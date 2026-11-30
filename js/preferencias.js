import { supabase, usuarioEsAdmin } from './supabase.js';

export const STORAGE_KEY = 'infosys_preferencias_usuario';

export const DEFAULTS = Object.freeze({
    theme: 'claro',
    fontSize: 'normal',
    lang: 'es'
});

const TEXTOS_COMPARTIDOS = {
    es: {
        nav_inicio: 'Inicio',
        nav_productos: 'Productos',
        nav_pedido: 'Hacer Pedido',
        nav_config: 'Configuración',
        nav_admin: 'Panel de administración',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_inicio: 'Home',
        nav_productos: 'Products',
        nav_pedido: 'Place Order',
        nav_config: 'Settings',
        nav_admin: 'Admin Panel',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

export function leerPreferenciasUsuario() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            theme: parsed.theme === 'oscuro' ? 'oscuro' : DEFAULTS.theme,
            fontSize: ['normal', 'grande', 'extra'].includes(parsed.fontSize)
                ? parsed.fontSize
                : DEFAULTS.fontSize,
            lang: ['es', 'en'].includes(parsed.lang) ? parsed.lang : DEFAULTS.lang
        };
    } catch {
        return { ...DEFAULTS };
    }
}

export function guardarPreferenciasUsuario(prefs) {
    const limpias = {
        theme: prefs?.theme === 'oscuro' ? 'oscuro' : DEFAULTS.theme,
        fontSize: ['normal', 'grande', 'extra'].includes(prefs?.fontSize)
            ? prefs.fontSize
            : DEFAULTS.fontSize,
        lang: ['es', 'en'].includes(prefs?.lang) ? prefs.lang : DEFAULTS.lang
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(limpias));
    } catch (err) {
        console.warn('No se pudieron guardar las preferencias:', err);
    }

    return limpias;
}

export function aplicarPreferenciasGlobales(extrasPorIdioma = {}) {
    const prefs = leerPreferenciasUsuario();
    const root = document.documentElement;

    root.classList.toggle('theme-dark', prefs.theme === 'oscuro');

    root.classList.remove('font-large', 'font-xlarge');
    if (prefs.fontSize === 'grande') {
        root.classList.add('font-large');
    } else if (prefs.fontSize === 'extra') {
        root.classList.add('font-xlarge');
    }

    root.lang = prefs.lang;

    const baseDict = TEXTOS_COMPARTIDOS[prefs.lang] || TEXTOS_COMPARTIDOS.es;
    const extraDict = extrasPorIdioma[prefs.lang] || {};
    const dict = { ...baseDict, ...extraDict };

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const clave = el.getAttribute('data-i18n');
        if (clave && dict[clave]) {
            el.textContent = dict[clave];
        }
    });

    return prefs;
}

export async function revelarEnlaceAdminSiCorresponde() {
    const navAdminLink = document.getElementById('nav-admin-link');
    if (!navAdminLink) return;

    navAdminLink.hidden = true;
    navAdminLink.setAttribute('href', './login.html');

    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session?.user) {
            return;
        }

        const esAdmin = await usuarioEsAdmin(session.user.id);
        if (esAdmin) {
            navAdminLink.setAttribute('href', './login.html?destino=administracion');
            navAdminLink.hidden = false;
        }
    } catch (err) {
        console.warn('No se pudo verificar permisos de administrador:', err);
    }
}

aplicarPreferenciasGlobales();

window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
        aplicarPreferenciasGlobales();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    aplicarPreferenciasGlobales();
    revelarEnlaceAdminSiCorresponde();
});