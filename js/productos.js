import { supabase, usuarioEsAdmin } from './supabase.js';
import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const productGrid = document.getElementById('product-grid');
const buscarCatalogoInput = document.getElementById('buscar-catalogo');
const filtroCategoriaCatalogo = document.getElementById('filtro-categoria-catalogo');
const navAdminLink = document.getElementById('nav-admin-link');

// Modal de detalle
const productDetailModal = document.getElementById('product-detail-modal');
const btnCerrarModalProd = document.getElementById('btn-cerrar-modal-prod');
const btnCerrarModalSec = document.getElementById('btn-cerrar-modal-sec');
const modalProdCategoria = document.getElementById('modal-prod-categoria');
const modalProdMedia = document.getElementById('modal-prod-media');
const modalProdTitle = document.getElementById('modal-prod-title');
const modalProdDesc = document.getElementById('modal-prod-desc');
const modalProdPrice = document.getElementById('modal-prod-price');
const modalProdOrderLink = document.getElementById('modal-prod-order-link');

const TEXTOS_CATALOGO = {
    es: {
        nav_config: 'Configuración',
        nav_admin: 'Panel de administración',
        catalogo_titulo: 'Catálogo de Productos',
        catalogo_subtitulo: 'Tocá un producto para ver todos sus detalles o pasá directo al formulario para pedirlo.',
        buscar_label: 'Buscar producto en el catálogo',
        buscar_placeholder: 'Buscar por nombre o descripción...',
        categoria_label: 'Filtrar por categoría',
        todas_categorias: 'Todas las categorías',
        cargando_catalogo: 'Cargando catálogo...',
        sin_imagen: 'Sin imagen',
        imagen_no_disponible: 'Imagen no disponible',
        sin_categoria: 'General',
        sin_nombre: 'Producto sin nombre',
        sin_descripcion: 'Sin descripción detallada.',
        solicitar_corto: 'Solicitar',
        solicitar_producto: 'Solicitar este producto',
        cerrar_modal: 'Cerrar',
        ver_detalles: 'Ver detalles de',
        sin_productos: 'No hay productos estándar disponibles por el momento.',
        pedido_personalizado: 'Solicitar proyecto personalizado',
        sin_coincidencias: 'No se encontraron productos que coincidan con tu búsqueda.',
        error_carga: 'No se pudo cargar el catálogo en este momento.',
        reintentar: 'Reintentar',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        nav_admin: 'Admin Panel',
        catalogo_titulo: 'Product Catalog',
        catalogo_subtitulo: 'Tap a product to view all details or go straight to the order form.',
        buscar_label: 'Search product in catalog',
        buscar_placeholder: 'Search by name or description...',
        categoria_label: 'Filter by category',
        todas_categorias: 'All categories',
        cargando_catalogo: 'Loading catalog...',
        sin_imagen: 'No image',
        imagen_no_disponible: 'Image unavailable',
        sin_categoria: 'General',
        sin_nombre: 'Unnamed product',
        sin_descripcion: 'No detailed description.',
        solicitar_corto: 'Order',
        solicitar_producto: 'Order this product',
        cerrar_modal: 'Close',
        ver_detalles: 'View details for',
        sin_productos: 'No standard products available right now.',
        pedido_personalizado: 'Request custom project',
        sin_coincidencias: 'No products matched your search.',
        error_carga: 'Could not load the catalog right now.',
        reintentar: 'Retry',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

let cacheCatalogo = [];
let ultimoElementoEnfocado = null;

function obtenerDict() {
    const { lang } = leerPreferenciasUsuario();
    return TEXTOS_CATALOGO[lang] || TEXTOS_CATALOGO.es;
}

function aplicarIdiomaCatalogo() {
    const prefs = aplicarPreferenciasGlobales(TEXTOS_CATALOGO);
    const dict = TEXTOS_CATALOGO[prefs.lang] || TEXTOS_CATALOGO.es;

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const clave = el.getAttribute('data-i18n-placeholder');
        if (clave && dict[clave]) {
            el.setAttribute('placeholder', dict[clave]);
        }
    });

    if (btnCerrarModalProd) {
        btnCerrarModalProd.setAttribute('aria-label', dict.cerrar_modal);
    }
}

function escaparTexto(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

function normalizarTexto(texto) {
    return String(texto ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function formatearPrecio(precio) {
    return Number(precio || 0).toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function construirUrlPedido(prod) {
    const identificador = encodeURIComponent(String(prod.id ?? prod.nombre ?? ''));
    return `./formularios.html?producto=${identificador}`;
}

function esUrlImagenSegura(url) {
    if (!url || typeof url !== 'string') return false;
    const limpia = url.trim();
    return (
        limpia.startsWith('https://') ||
        limpia.startsWith('http://') ||
        limpia.startsWith('./') ||
        limpia.startsWith('/')
    );
}

function construirMediaProducto(prod, claseExtra = '') {
    const dict = obtenerDict();
    const mediaBox = document.createElement('div');
    mediaBox.className = `product-media ${claseExtra}`.trim();

    const mostrarRespaldo = () => {
        mediaBox.innerHTML = `<span class="product-placeholder">${escaparTexto(dict.sin_imagen)}</span>`;
    };

    if (!esUrlImagenSegura(prod.imagen_url)) {
        mostrarRespaldo();
        return mediaBox;
    }

    const img = document.createElement('img');
    img.src = prod.imagen_url.trim();
    img.alt = prod.nombre || dict.sin_nombre;
    img.loading = 'lazy';
    img.addEventListener('error', mostrarRespaldo, { once: true });

    mediaBox.appendChild(img);
    return mediaBox;
}

function abrirModalProducto(prod, triggerElement = null) {
    if (!productDetailModal || !prod) return;

    const dict = obtenerDict();
    ultimoElementoEnfocado = triggerElement || document.activeElement;

    const categoriaTexto = String(prod.categoria || '').trim() || dict.sin_categoria;
    if (modalProdCategoria) modalProdCategoria.textContent = categoriaTexto;
    if (modalProdTitle) modalProdTitle.textContent = prod.nombre || dict.sin_nombre;
    if (modalProdDesc) {
        modalProdDesc.textContent = prod.descripcion || dict.sin_descripcion;
    }
    if (modalProdPrice) {
        modalProdPrice.textContent = `$${formatearPrecio(prod.precio)}`;
    }
    if (modalProdOrderLink) {
        modalProdOrderLink.href = construirUrlPedido(prod);
    }

    if (modalProdMedia) {
        modalProdMedia.innerHTML = '';
        if (esUrlImagenSegura(prod.imagen_url)) {
            const img = document.createElement('img');
            img.src = prod.imagen_url.trim();
            img.alt = prod.nombre || dict.sin_nombre;
            img.addEventListener(
                'error',
                () => {
                    modalProdMedia.innerHTML = `<span class="product-placeholder">${escaparTexto(dict.imagen_no_disponible)}</span>`;
                },
                { once: true }
            );
            modalProdMedia.appendChild(img);
        } else {
            modalProdMedia.innerHTML = `<span class="product-placeholder">${escaparTexto(dict.imagen_no_disponible)}</span>`;
        }
    }

    productDetailModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(() => btnCerrarModalProd?.focus(), 0);
}

function cerrarModalProducto() {
    if (!productDetailModal) return;
    productDetailModal.hidden = true;
    document.body.classList.remove('modal-open');

    if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === 'function') {
        ultimoElementoEnfocado.focus();
    }
    ultimoElementoEnfocado = null;
}

if (btnCerrarModalProd) {
    btnCerrarModalProd.addEventListener('click', cerrarModalProducto);
}

if (btnCerrarModalSec) {
    btnCerrarModalSec.addEventListener('click', cerrarModalProducto);
}

if (productDetailModal) {
    productDetailModal.addEventListener('click', (e) => {
        if (e.target === productDetailModal) {
            cerrarModalProducto();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && productDetailModal && !productDetailModal.hidden) {
        cerrarModalProducto();
    }
});

function sincronizarCategoriasCatalogo() {
    if (!filtroCategoriaCatalogo) return;

    const dict = obtenerDict();
    const seleccionActual = filtroCategoriaCatalogo.value || 'todas';
    const categorias = Array.from(
        new Set(
            cacheCatalogo
                .map((p) => String(p.categoria || '').trim())
                .filter(Boolean)
        )
    ).sort((a, b) => a.localeCompare(b, 'es'));

    filtroCategoriaCatalogo.innerHTML = `<option value="todas">${escaparTexto(dict.todas_categorias)}</option>`;
    categorias.forEach((cat) => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        if (cat === seleccionActual) {
            option.selected = true;
        }
        filtroCategoriaCatalogo.appendChild(option);
    });
}

function renderizarCatalogo() {
    if (!productGrid) return;

    const dict = obtenerDict();
    const consulta = normalizarTexto(buscarCatalogoInput ? buscarCatalogoInput.value : '');
    const categoriaSeleccionada = filtroCategoriaCatalogo ? filtroCategoriaCatalogo.value : 'todas';

    const filtrados = cacheCatalogo.filter((prod) => {
        const catProd = String(prod.categoria || '').trim();
        const coincideCategoria = categoriaSeleccionada === 'todas' || catProd === categoriaSeleccionada;
        if (!coincideCategoria) return false;

        if (!consulta) return true;
        const textoBuscable = normalizarTexto(
            `${prod.nombre || ''} ${prod.descripcion || ''} ${catProd}`
        );
        return textoBuscable.includes(consulta);
    });

    productGrid.innerHTML = '';

    if (cacheCatalogo.length === 0) {
        productGrid.innerHTML = `
            <div class="status-message">
                <p>${escaparTexto(dict.sin_productos)}</p>
                <a href="./formularios.html" class="btn-order btn-order--inline">${escaparTexto(dict.pedido_personalizado)}</a>
            </div>
        `;
        return;
    }

    if (filtrados.length === 0) {
        productGrid.innerHTML = `<p class="status-message">${escaparTexto(dict.sin_coincidencias)}</p>`;
        return;
    }

    filtrados.forEach((prod) => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${dict.ver_detalles} ${prod.nombre || dict.sin_nombre}`);

        const nombreSeguro = escaparTexto(prod.nombre || dict.sin_nombre);
        const categoriaTexto = String(prod.categoria || '').trim();
        const categoriaSegura = escaparTexto(categoriaTexto);
        const descripcionSegura = escaparTexto(prod.descripcion || dict.sin_descripcion);
        const precioFormateado = formatearPrecio(prod.precio);
        const urlPedido = construirUrlPedido(prod);

        const mediaBox = construirMediaProducto(prod);

        const infoDiv = document.createElement('div');
        infoDiv.className = 'product-info';
        infoDiv.innerHTML = `
            <div class="product-body-top">
                ${categoriaSegura ? `<span class="product-category">${categoriaSegura}</span>` : ''}
                <h2 class="product-title">${nombreSeguro}</h2>
                <p class="product-desc">${descripcionSegura}</p>
            </div>
            <div class="product-footer">
                <div class="product-price">$${precioFormateado}</div>
                <a href="${urlPedido}" class="btn-order">${escaparTexto(dict.solicitar_corto)}</a>
            </div>
        `;

        const linkOrden = infoDiv.querySelector('.btn-order');
        if (linkOrden) {
            linkOrden.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }

        card.addEventListener('click', () => abrirModalProducto(prod, card));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrirModalProducto(prod, card);
            }
        });

        card.appendChild(mediaBox);
        card.appendChild(infoDiv);
        productGrid.appendChild(card);
    });
}

async function verificarEnlaceAdmin() {
    if (!navAdminLink) return;
    navAdminLink.hidden = true;
    navAdminLink.setAttribute('href', './login.html');

    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session?.user) return;

        const esAdmin = await usuarioEsAdmin(session.user.id);
        if (esAdmin) {
            navAdminLink.setAttribute('href', './login.html?destino=administracion');
            navAdminLink.hidden = false;
        }
    } catch (err) {
        console.warn('No se pudo verificar estado de administrador:', err);
    }
}

async function cargarCatalogo() {
    if (!productGrid) return;

    const dict = obtenerDict();

    try {
        const { data: productos, error } = await supabase
            .from('productos')
            .select('id, nombre, descripcion, categoria, precio, imagen_url, activo, created_at')
            .eq('activo', true)
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        cacheCatalogo = productos || [];
        sincronizarCategoriasCatalogo();
        renderizarCatalogo();
    } catch (err) {
        console.error('Error al cargar productos:', err);
        productGrid.innerHTML = `
            <div class="status-message status-message--error">
                <p>${escaparTexto(dict.error_carga)}</p>
                <button type="button" class="btn-retry" id="btn-reintentar-catalogo">${escaparTexto(dict.reintentar)}</button>
            </div>
        `;
        document.getElementById('btn-reintentar-catalogo')?.addEventListener('click', cargarCatalogo);
    }
}

if (buscarCatalogoInput) {
    buscarCatalogoInput.addEventListener('input', renderizarCatalogo);
}

if (filtroCategoriaCatalogo) {
    filtroCategoriaCatalogo.addEventListener('change', renderizarCatalogo);
}

window.addEventListener('storage', (e) => {
    if (e.key === 'infosys_preferencias_usuario') {
        aplicarIdiomaCatalogo();
        sincronizarCategoriasCatalogo();
        renderizarCatalogo();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    aplicarIdiomaCatalogo();
    await Promise.all([cargarCatalogo(), verificarEnlaceAdmin()]);
});