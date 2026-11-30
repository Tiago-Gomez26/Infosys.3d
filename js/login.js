import { supabase, usuarioEsAdmin } from './supabase.js';
import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('admin-email');
const passwordInput = document.getElementById('admin-password');
const btnLogin = document.getElementById('btn-login');
const feedbackBox = document.getElementById('login-feedback');

const TEXTOS_LOGIN = {
    es: {
        nav_config: 'Configuración',
        login_tag: 'Acceso Restringido',
        login_titulo: 'Iniciar Sesión',
        login_subtitulo: 'Ingreso exclusivo para el administrador de InfoSys.',
        label_email: 'Correo Electrónico',
        placeholder_email: 'admin@infosys.com',
        label_password: 'Contraseña',
        btn_ingresar: 'Ingresar',
        btn_ingresando: 'Verificando...',
        volver_inicio: '← Volver al inicio',
        campos_vacios: 'Ingresá correo electrónico y contraseña.',
        email_invalido: 'Ingresá un correo electrónico válido.',
        no_autorizado: 'Tu cuenta no tiene permisos de administrador para acceder al panel.',
        error_generico: 'No se pudo iniciar sesión. Verificá tus credenciales.',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        login_tag: 'Restricted Access',
        login_titulo: 'Sign In',
        login_subtitulo: 'Exclusive access for the InfoSys administrator.',
        label_email: 'Email Address',
        placeholder_email: 'admin@infosys.com',
        label_password: 'Password',
        btn_ingresar: 'Sign In',
        btn_ingresando: 'Verifying...',
        volver_inicio: '← Back to home',
        campos_vacios: 'Please enter your email and password.',
        email_invalido: 'Please enter a valid email address.',
        no_autorizado: 'Your account does not have administrator permissions to access the panel.',
        error_generico: 'Could not sign in. Please check your credentials.',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

function obtenerDict() {
    const { lang } = leerPreferenciasUsuario();
    return TEXTOS_LOGIN[lang] || TEXTOS_LOGIN.es;
}

function aplicarIdiomaLogin() {
    const prefs = aplicarPreferenciasGlobales(TEXTOS_LOGIN);
    const dict = TEXTOS_LOGIN[prefs.lang] || TEXTOS_LOGIN.es;

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const clave = el.getAttribute('data-i18n-placeholder');
        if (clave && dict[clave]) {
            el.setAttribute('placeholder', dict[clave]);
        }
    });

    if (btnLogin && !btnLogin.disabled) {
        btnLogin.textContent = dict.btn_ingresar;
    }
}

function mostrarFeedback(mensaje, tipo = 'error') {
    if (!feedbackBox) return;
    feedbackBox.textContent = mensaje;
    feedbackBox.className = `feedback-box feedback-box--${tipo}`;
    feedbackBox.hidden = false;
}

function ocultarFeedback() {
    if (!feedbackBox) return;
    feedbackBox.textContent = '';
    feedbackBox.hidden = true;
}

function establecerCargando(cargando) {
    const dict = obtenerDict();
    if (!btnLogin) return;
    btnLogin.disabled = cargando;
    btnLogin.textContent = cargando ? dict.btn_ingresando : dict.btn_ingresar;
    if (emailInput) emailInput.disabled = cargando;
    if (passwordInput) passwordInput.disabled = cargando;
}

async function validarYRedirigirAdmin(userId) {
    const dict = obtenerDict();
    const esAdmin = await usuarioEsAdmin(userId);

    if (!esAdmin) {
        await supabase.auth.signOut();
        mostrarFeedback(dict.no_autorizado, 'error');
        establecerCargando(false);
        return false;
    }

    window.location.replace('./administracion.html');
    return true;
}

async function comprobarSesion() {
    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session?.user) {
            return;
        }

        establecerCargando(true);
        await validarYRedirigirAdmin(session.user.id);
    } catch (err) {
        console.error('Error al comprobar sesión:', err);
        establecerCargando(false);
    }
}

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        ocultarFeedback();

        const dict = obtenerDict();
        const email = emailInput ? emailInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';

        if (!email || !password) {
            mostrarFeedback(dict.campos_vacios, 'error');
            return;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!emailValido) {
            mostrarFeedback(dict.email_invalido, 'error');
            emailInput?.focus();
            return;
        }

        establecerCargando(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                throw error;
            }

            const userId = data?.user?.id || data?.session?.user?.id;
            if (!userId) {
                throw new Error('No se obtuvo el usuario de la sesión.');
            }

            await validarYRedirigirAdmin(userId);
        } catch (err) {
            console.error('Error al iniciar sesión:', err);
            const mensajeError = err?.message ? `${dict.error_generico} (${err.message})` : dict.error_generico;
            mostrarFeedback(mensajeError, 'error');
            establecerCargando(false);
        }
    });
}

window.addEventListener('storage', (e) => {
    if (e.key === 'infosys_preferencias_usuario') {
        aplicarIdiomaLogin();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    aplicarIdiomaLogin();
    await comprobarSesion();
});