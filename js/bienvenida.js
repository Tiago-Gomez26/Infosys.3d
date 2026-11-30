import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const TEXTOS_BIENVENIDA = {
    es: {
        nav_config: 'Configuración',
        welcome_badge: 'Agenda e Impresión 3D',
        welcome_title: 'Bienvenido a InfoSys',
        welcome_subtitle: 'Consultá nuestro catálogo de piezas disponibles, coordiná tu pedido en pocos pasos o solicitá un proyecto personalizado sin necesidad de iniciar sesión.',
        step_1_title: 'Revisá el catálogo',
        step_1_desc: 'Explorá los productos y modelos disponibles.',
        step_2_title: 'Completá el formulario',
        step_2_desc: 'Ingresá tus datos, elegí producto y color, o pedí un diseño a medida.',
        step_3_title: 'Confirmá tu encargo',
        step_3_desc: 'Enviá tu solicitud para agendar y coordinar la fabricación.',
        btn_explorar: 'Explorar Productos',
        btn_solicitar: 'Solicitar Pedido',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        welcome_badge: 'Schedule & 3D Printing',
        welcome_title: 'Welcome to InfoSys',
        welcome_subtitle: 'Browse our catalog of available parts, coordinate your order in a few steps, or request a custom project without signing in.',
        step_1_title: 'Check the catalog',
        step_1_desc: 'Explore available products and models.',
        step_2_title: 'Fill out the form',
        step_2_desc: 'Enter your details, choose a product and color, or request a custom design.',
        step_3_title: 'Confirm your order',
        step_3_desc: 'Submit your request to schedule and coordinate production.',
        btn_explorar: 'Explore Products',
        btn_solicitar: 'Request Order',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

function aplicarIdiomaBienvenida() {
    const prefs = leerPreferenciasUsuario();
    aplicarPreferenciasGlobales(TEXTOS_BIENVENIDA);

    const stepsContainer = document.querySelector('.steps-summary');
    if (stepsContainer) {
        stepsContainer.setAttribute(
            'aria-label',
            prefs.lang === 'en' ? 'Simple steps to order' : 'Pasos simples para pedir'
        );
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.step-item');
    cards.forEach((item, index) => {
        item.dataset.stepIndex = String(index + 1);
    });

    aplicarIdiomaBienvenida();
});

window.addEventListener('storage', (e) => {
    if (e.key === 'infosys_preferencias_usuario') {
        aplicarIdiomaBienvenida();
    }
});