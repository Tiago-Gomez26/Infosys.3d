import { supabase } from './supabase.js';
import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const catalogProductBox = document.getElementById('catalog-product-box');
const productoSelect = document.getElementById('producto-select');
const colorSelect = document.getElementById('color-select');
const checkPersonalizado = document.getElementById('check-personalizado');
const customProjectBox = document.getElementById('custom-project-box');
const detallePersonalizadoInput = document.getElementById('detalle-personalizado');
const orderForm = document.getElementById('order-form');
const btnSubmitOrder = document.getElementById('btn-submit-order');
const feedbackBox = document.getElementById('form-feedback');

const TEXTOS_FORMULARIO = {
    es: {
        nav_config: 'Configuración',
        form_titulo: 'Solicitud de Pedido',
        form_subtitulo: 'Completá tus datos de contacto, seleccioná un producto o indicá si querés un proyecto personalizado.',
        legend_datos: 'Datos Personales',
        label_nombre: 'Nombre',
        placeholder_nombre: 'Ingrese su nombre',
        label_apellido: 'Apellido',
        placeholder_apellido: 'Ingrese su apellido',
        label_telefono: 'Teléfono',
        placeholder_telefono: 'Ej: 3571000000',
        legend_producto: 'Selección de Producto y Color',
        label_producto: 'Producto',
        opcion_producto_default: '-- Seleccione un producto --',
        label_color: 'Color Disponible',
        opcion_color_default: '-- Seleccione un color --',
        color_negro_mate: 'Negro Mate',
        color_blanco_perla: 'Blanco Perla',
        color_gris_titanio: 'Gris Titanio',
        color_azul_marino: 'Azul Marino',
        color_rojo_sobrio: 'Rojo Sobrio',
        color_transparente: 'Transparente',
        legend_personalizado: 'Proyecto Personalizado',
        check_personalizado: 'Deseo solicitar un proyecto personalizado',
        label_detalle_personalizado: 'Descripción del proyecto personalizado',
        placeholder_detalle_personalizado: 'Indicá medidas, características, material o enlace de referencia...',
        aviso_privacidad: 'Los datos ingresados se utilizarán exclusivamente para registrar tu pedido y coordinar la entrega por WhatsApp.',
        btn_enviar: 'Enviar Pedido',
        btn_enviando: 'Enviando...',
        error_datos_personales: 'Por favor completá nombre, apellido y teléfono.',
        error_producto: 'Seleccioná un producto o marcá la opción de proyecto personalizado.',
        error_detalle: 'Describí los detalles del proyecto personalizado.',
        error_producto_no_disponible: 'El producto seleccionado no existe o no está disponible actualmente.',
        exito_pedido: 'Tu solicitud fue registrada correctamente en la agenda de InfoSys.',
        error_registro: 'No se pudo registrar el pedido.',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        form_titulo: 'Order Request',
        form_subtitulo: 'Enter your contact details, select a product, or let us know if you want a custom project.',
        legend_datos: 'Personal Details',
        label_nombre: 'First Name',
        placeholder_nombre: 'Enter your first name',
        label_apellido: 'Last Name',
        placeholder_apellido: 'Enter your last name',
        label_telefono: 'Phone Number',
        placeholder_telefono: 'E.g. 3571000000',
        legend_producto: 'Product & Color Selection',
        label_producto: 'Product',
        opcion_producto_default: '-- Select a product --',
        label_color: 'Available Color',
        opcion_color_default: '-- Select a color --',
        color_negro_mate: 'Matte Black',
        color_blanco_perla: 'Pearl White',
        color_gris_titanio: 'Titanium Gray',
        color_azul_marino: 'Navy Blue',
        color_rojo_sobrio: 'Deep Red',
        color_transparente: 'Transparent',
        legend_personalizado: 'Custom Project',
        check_personalizado: 'I want to request a custom project',
        label_detalle_personalizado: 'Custom project description',
        placeholder_detalle_personalizado: 'Specify dimensions, features, material, or a reference link...',
        aviso_privacidad: 'The information provided will be used solely to register your order and coordinate delivery via WhatsApp.',
        btn_enviar: 'Submit Order',
        btn_enviando: 'Submitting...',
        error_datos_personales: 'Please enter your first name, last name, and phone number.',
        error_producto: 'Select a product or check the custom project option.',
        error_detalle: 'Describe the details of your custom project.',
        error_producto_no_disponible: 'The selected product does not exist or is currently unavailable.',
        exito_pedido: 'Your request has been registered in the InfoSys schedule.',
        error_registro: 'Could not register the order.',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

let productosActivosCache = [];
let preseleccionPendiente = '';

function obtenerDict() {
    const { lang } = leerPreferenciasUsuario();
    return TEXTOS_FORMULARIO[lang] || TEXTOS_FORMULARIO.es;
}

function mostrarFeedback(mensaje, tipo = 'error') {
    if (!feedbackBox) return;
    feedbackBox.textContent = mensaje;
    feedbackBox.className = `feedback-box feedback-box--${tipo}`;
    feedbackBox.hidden = false;
    feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function ocultarFeedback() {
    if (!feedbackBox) return;
    feedbackBox.textContent = '';
    feedbackBox.hidden = true;
}

function establecerCargando(cargando) {
    const dict = obtenerDict();
    if (btnSubmitOrder) {
        btnSubmitOrder.disabled = cargando;
        btnSubmitOrder.textContent = cargando ? dict.btn_enviando : dict.btn_enviar;
    }
}

function obtenerProductoDesdeUrl() {
    const params = new URLSearchParams(window.location.search);
    return (params.get('producto') || params.get('id') || '').trim();
}

function renderizarOpcionesProductos(seleccionPrevia = '') {
    if (!productoSelect) return;

    const dict = obtenerDict();
    const valorActual = seleccionPrevia || productoSelect.value || '';

    productoSelect.innerHTML = '';
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = dict.opcion_producto_default;
    productoSelect.appendChild(defaultOption);

    productosActivosCache.forEach((prod) => {
        const option = document.createElement('option');
        option.value = String(prod.id);
        const precioFormateado = Number(prod.precio || 0).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        option.textContent = `${prod.nombre} ($${precioFormateado})`;

        if (
            valorActual &&
            (String(prod.id) === valorActual || prod.nombre === valorActual)
        ) {
            option.selected = true;
        }

        productoSelect.appendChild(option);
    });
}

function aplicarIdiomaFormulario() {
    const prefs = aplicarPreferenciasGlobales(TEXTOS_FORMULARIO);
    const dict = TEXTOS_FORMULARIO[prefs.lang] || TEXTOS_FORMULARIO.es;

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const clave = el.getAttribute('data-i18n-placeholder');
        if (clave && dict[clave]) {
            el.setAttribute('placeholder', dict[clave]);
        }
    });

    if (btnSubmitOrder && !btnSubmitOrder.disabled) {
        btnSubmitOrder.textContent = dict.btn_enviar;
    }

    renderizarOpcionesProductos();
}

function actualizarModoPersonalizado(esPersonalizado) {
    if (productoSelect) {
        productoSelect.disabled = esPersonalizado;
        if (esPersonalizado) {
            productoSelect.value = '';
        }
    }

    if (catalogProductBox) {
        catalogProductBox.hidden = esPersonalizado;
    }

    if (customProjectBox) {
        customProjectBox.hidden = !esPersonalizado;
    }

    if (!esPersonalizado && detallePersonalizadoInput) {
        detallePersonalizadoInput.value = '';
    }

    if (esPersonalizado) {
        setTimeout(() => detallePersonalizadoInput?.focus(), 0);
    }
}

async function poblarProductos() {
    if (!productoSelect) return;

    preseleccionPendiente = obtenerProductoDesdeUrl();

    try {
        const { data: productos, error } = await supabase
            .from('productos')
            .select('id, nombre, precio')
            .eq('activo', true)
            .order('nombre', { ascending: true });

        if (error) {
            throw error;
        }

        productosActivosCache = productos || [];
        renderizarOpcionesProductos(preseleccionPendiente);
        preseleccionPendiente = '';
    } catch (err) {
        console.error('Error al cargar productos en el formulario:', err);
    }
}

async function validarProductoActivo(productoId) {
    if (!productoId) return null;

    const enCache = productosActivosCache.find((p) => String(p.id) === String(productoId));
    if (!enCache) return null;

    const { data, error } = await supabase
        .from('productos')
        .select('id, nombre')
        .eq('id', enCache.id)
        .eq('activo', true)
        .maybeSingle();

    if (error || !data) {
        return null;
    }

    return data;
}

if (checkPersonalizado) {
    checkPersonalizado.addEventListener('change', (e) => {
        actualizarModoPersonalizado(Boolean(e.target.checked));
    });
}

if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        ocultarFeedback();

        const dict = obtenerDict();
        const nombreInput = document.getElementById('nombre');
        const apellidoInput = document.getElementById('apellido');
        const telefonoInput = document.getElementById('telefono');

        const nombre = nombreInput?.value.trim() || '';
        const apellido = apellidoInput?.value.trim() || '';
        const telefono = telefonoInput?.value.trim() || '';
        const esPersonalizado = checkPersonalizado ? Boolean(checkPersonalizado.checked) : false;
        const productoIdSeleccionado = !esPersonalizado && productoSelect ? productoSelect.value.trim() : '';
        const color = colorSelect ? colorSelect.value.trim() : '';
        const detallePersonalizado = esPersonalizado && detallePersonalizadoInput
            ? detallePersonalizadoInput.value.trim()
            : '';

        if (!nombre || !apellido || !telefono) {
            mostrarFeedback(dict.error_datos_personales, 'error');
            if (!nombre) nombreInput?.focus();
            else if (!apellido) apellidoInput?.focus();
            else telefonoInput?.focus();
            return;
        }

        if (!esPersonalizado && !productoIdSeleccionado) {
            mostrarFeedback(dict.error_producto, 'error');
            productoSelect?.focus();
            return;
        }

        if (esPersonalizado && !detallePersonalizado) {
            mostrarFeedback(dict.error_detalle, 'error');
            detallePersonalizadoInput?.focus();
            return;
        }

        establecerCargando(true);

        try {
            let nombreProductoValido = null;

            if (!esPersonalizado) {
                const productoValidado = await validarProductoActivo(productoIdSeleccionado);
                if (!productoValidado) {
                    mostrarFeedback(dict.error_producto_no_disponible, 'error');
                    return;
                }
                nombreProductoValido = productoValidado.nombre;
            }

            const { error } = await supabase
                .from('agenda_pedidos')
                .insert([
                    {
                        nombre,
                        apellido,
                        telefono,
                        producto: esPersonalizado ? null : nombreProductoValido,
                        color: color || null,
                        es_personalizado: esPersonalizado,
                        detalle_personalizado: esPersonalizado ? detallePersonalizado : null,
                        estado: 'Pendiente'
                    }
                ]);

            if (error) {
                throw error;
            }

            mostrarFeedback(dict.exito_pedido, 'success');
            orderForm.reset();
            actualizarModoPersonalizado(false);
            renderizarOpcionesProductos('');
        } catch (err) {
            console.error('Error al registrar pedido:', err);
            const detalleError = err?.message ? ` (${err.message})` : '';
            mostrarFeedback(`${dict.error_registro}${detalleError}`, 'error');
        } finally {
            establecerCargando(false);
        }
    });
}

window.addEventListener('storage', (e) => {
    if (e.key === 'infosys_preferencias_usuario') {
        aplicarIdiomaFormulario();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    actualizarModoPersonalizado(Boolean(checkPersonalizado?.checked));
    aplicarIdiomaFormulario();
    await poblarProductos();
});