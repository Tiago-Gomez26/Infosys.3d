import { supabase, usuarioEsAdmin } from './supabase.js';
import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const STORAGE_KEY = 'infosys_preferencias_usuario';

const DEFAULTS = {
    theme: 'claro',
    fontSize: 'normal',
    lang: 'es'
};

const TRADUCCIONES = {
    es: {
        nav_config: 'Configuración',
        config_titulo: 'Configuración',
        config_subtitulo: 'Ajustá cómo se ve la aplicación en tu dispositivo. Los cambios se guardan automáticamente.',
        tema_titulo: 'Apariencia',
        tema_desc: 'Elegí entre modo claro y modo oscuro para descansar la vista.',
        tema_claro: 'Modo claro',
        tema_oscuro: 'Modo oscuro',
        letra_titulo: 'Tamaño de letra',
        letra_desc: 'Agrandá los textos para leer con mayor comodidad.',
        letra_normal: 'Normal',
        letra_grande: 'Grande',
        letra_extra: 'Muy grande',
        idioma_titulo: 'Idioma',
        idioma_desc: 'Seleccioná el idioma de la interfaz.',
        restablecer: 'Restablecer valores por defecto',
        mini_login: 'Login',
        guardado: 'Preferencia guardada.',
        restablecido: 'Valores por defecto restaurados.',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        config_titulo: 'Settings',
        config_subtitulo: 'Customize how the app looks on your device. Changes are saved automatically.',
        tema_titulo: 'Appearance',
        tema_desc: 'Switch between light and dark mode for comfortable viewing.',
        tema_claro: 'Light mode',
        tema_oscuro: 'Dark mode',
        letra_titulo: 'Font size',
        letra_desc: 'Increase text size for easier reading.',
        letra_normal: 'Normal',
        letra_grande: 'Large',
        letra_extra: 'Extra large',
        idioma_titulo: 'Language',
        idioma_desc: 'Select the interface language.',
        restablecer: 'Reset to default values',
        mini_login: 'Login',
        guardado: 'Preference saved.',
        restablecido: 'Default values restored.',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

const btnRestablecer = document.getElementById('btn-restablecer-config');
const miniLoginBtn = document.getElementById('mini-login-btn');
const statusMsg = document.getElementById('config-status-msg');

function leerPreferencias() {
    return leerPreferenciasUsuario();
}

function guardarPreferencias(prefs) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (err) {
        console.warn('No se pudieron guardar las preferencias:', err);
    }
}

function actualizarEstadoBotones(prefs) {
    document.querySelectorAll('[data-theme]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-theme') === prefs.theme);
    });

    document.querySelectorAll('[data-font-size]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-font-size') === prefs.fontSize);
    });

    document.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-lang') === prefs.lang);
    });
}

function aplicarPreferencias(prefs, mostrarAviso = false) {
    guardarPreferencias(prefs);
    aplicarPreferenciasGlobales(TRADUCCIONES);
    actualizarEstadoBotones(prefs);

    const dict = TRADUCCIONES[prefs.lang] || TRADUCCIONES.es;
    if (mostrarAviso && statusMsg) {
        statusMsg.textContent = dict.guardado;
    }
}

async function prepararMiniLogin() {
    if (!miniLoginBtn) return;
    miniLoginBtn.setAttribute('href', './login.html');

    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session?.user) {
            return;
        }

        const esAdmin = await usuarioEsAdmin(session.user.id);
        if (esAdmin) {
            miniLoginBtn.setAttribute('href', './login.html?destino=administracion');
        }
    } catch (err) {
        console.warn('No se pudo verificar estado de sesión:', err);
    }
}

document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const actual = leerPreferencias();
        actual.theme = btn.getAttribute('data-theme');
        aplicarPreferencias(actual, true);
    });
});

document.querySelectorAll('[data-font-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const actual = leerPreferencias();
        actual.fontSize = btn.getAttribute('data-font-size');
        aplicarPreferencias(actual, true);
    });
});

document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const actual = leerPreferencias();
        actual.lang = btn.getAttribute('data-lang');
        aplicarPreferencias(actual, true);
    });
});

if (btnRestablecer) {
    btnRestablecer.addEventListener('click', () => {
        const porDefecto = { ...DEFAULTS };
        aplicarPreferencias(porDefecto, false);
        const dict = TRADUCCIONES[porDefecto.lang] || TRADUCCIONES.es;
        if (statusMsg) {
            statusMsg.textContent = dict.restablecido;
        }
    });
}

window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
        aplicarPreferencias(leerPreferencias(), false);
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    aplicarPreferencias(leerPreferencias(), false);
    await prepararMiniLogin();
});