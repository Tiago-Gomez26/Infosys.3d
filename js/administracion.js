import { supabase, BUCKET_PRODUCTOS, usuarioEsAdmin } from './supabase.js';
import { aplicarPreferenciasGlobales, leerPreferenciasUsuario } from './preferencias.js';

const adminMain = document.getElementById('admin-main');
const authGuardStatus = document.getElementById('auth-guard-status');
const btnLogout = document.getElementById('btn-logout');
const productFormFeedback = document.getElementById('product-form-feedback');

// Agenda
const buscarPedidoInput = document.getElementById('buscar-pedido');
const filtroEstado = document.getElementById('filtro-estado');
const agendaList = document.getElementById('agenda-list');

// Alta de producto
const productForm = document.getElementById('product-form');
const btnGuardar = document.getElementById('btn-guardar');

// Buscador, filtros y listado de productos
const buscarProductoInput = document.getElementById('buscar-producto');
const filtroCategoriaSelect = document.getElementById('filtro-categoria');
const filtroEstadoProdSelect = document.getElementById('filtro-estado-prod');
const adminProductList = document.getElementById('admin-product-list');

// Modal editar producto
const editProductModal = document.getElementById('edit-product-modal');
const btnCerrarModalEdit = document.getElementById('btn-cerrar-modal-edit');
const btnCancelarEdit = document.getElementById('btn-cancelar-edit');
const editProductForm = document.getElementById('edit-product-form');
const editProdId = document.getElementById('edit-prod-id');
const editProdImagenActual = document.getElementById('edit-prod-imagen-actual');
const editNombreProd = document.getElementById('edit-nombre-prod');
const editCategoriaProd = document.getElementById('edit-categoria-prod');
const editDescProd = document.getElementById('edit-desc-prod');
const editPrecioProd = document.getElementById('edit-precio-prod');
const editImagenProd = document.getElementById('edit-imagen-prod');
const editActivoProd = document.getElementById('edit-activo-prod');
const btnGuardarEdicion = document.getElementById('btn-guardar-edicion');
const editProductError = document.getElementById('edit-product-error');

const ESTADOS_VALIDOS = ['Pendiente', 'En proceso', 'Listo', 'Entregado'];
const FORMATOS_IMAGEN_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PESO_IMAGEN_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION_PX = 6000;
const STORAGE_HUERFANAS_KEY = 'infosys_imagenes_huerfanas_pendientes';

const TEXTOS_ADMIN = {
    es: {
        nav_config: 'Configuración',
        verificando_acceso: 'Verificando credenciales de administrador...',
        ver_catalogo: 'Ver Catálogo',
        cerrar_sesion: 'Cerrar Sesión',
        agenda_titulo: 'Agenda de Pedidos e Impresiones',
        agenda_subtitulo: 'Gestioná estados, contactá por WhatsApp o eliminá registros finalizados.',
        buscar_label: 'Buscar:',
        buscar_pedido_placeholder: 'Cliente, teléfono o producto...',
        buscar_prod_placeholder: 'Nombre, categoría o detalle...',
        estado_label: 'Estado:',
        categoria_filtro_label: 'Categoría:',
        todas_categorias: 'Todas las categorías',
        estado_todos: 'Todos',
        estado_pendiente: 'Pendiente',
        estado_proceso: 'En proceso',
        estado_listo: 'Listo',
        estado_entregado: 'Entregado',
        estado_activos: 'Activos',
        estado_pausados: 'Pausados',
        cargando_agenda: 'Cargando agenda...',
        cargando_productos: 'Cargando productos...',
        agregar_prod_titulo: 'Agregar Producto al Catálogo',
        agregar_prod_subtitulo: 'Completá los datos, asigná una categoría y subí una imagen del producto.',
        label_nombre_prod: 'Nombre del Producto',
        placeholder_nombre_prod: 'Ej: Soporte articulado para auriculares',
        label_categoria_prod: 'Categoría',
        placeholder_categoria_prod: 'Ej: Soportes',
        label_desc_prod: 'Descripción',
        placeholder_desc_prod: 'Detalles, material (PLA/PETG), medidas o compatibilidad...',
        label_precio_prod: 'Precio ($)',
        label_imagen_prod: 'Imagen',
        label_activo_prod: 'Publicar producto activo inmediatamente en el catálogo',
        btn_guardar_prod: 'Guardar Producto',
        btn_guardando: 'Guardando...',
        lista_prod_titulo: 'Productos en Catálogo',
        lista_prod_subtitulo: 'Filtrá por texto, categoría o estado; editá, pausá o eliminá artículos.',
        modal_editar_titulo: 'Modificar Producto',
        label_cambiar_imagen: 'Cambiar Imagen (opcional)',
        label_edit_activo: 'Producto activo (visible en catálogo)',
        btn_cancelar: 'Cancelar',
        btn_guardar_cambios: 'Guardar Cambios',
        btn_eliminando: 'Eliminando...',
        btn_modificar: 'Modificar',
        btn_pausar: 'Pausar',
        btn_activar: 'Activar',
        btn_eliminar: 'Eliminar',
        th_cliente: 'Cliente',
        th_telefono: 'Teléfono',
        th_pedido: 'Pedido / Proyecto',
        th_color: 'Color',
        th_estado: 'Estado',
        th_acciones: 'Acciones',
        th_imagen: 'Imagen',
        th_producto: 'Producto',
        th_categoria: 'Categoría',
        th_precio: 'Precio',
        sin_nombre: 'Sin nombre',
        personalizado_prefijo: 'Personalizado:',
        sin_detalle: 'Sin detalle',
        sin_especificar: 'Sin especificar',
        sin_categoria: 'General',
        estado_activo_badge: 'Activo',
        estado_pausado_badge: 'Pausado',
        sin_agenda: 'No hay registros en la agenda que coincidan con el filtro.',
        error_agenda: 'Error al cargar la agenda de pedidos.',
        sin_productos_filtro: 'No hay productos que coincidan con los filtros seleccionados.',
        error_productos: 'Error al cargar los productos.',
        no_autorizado: 'Tu cuenta no tiene permisos de administrador.',
        confirm_eliminar_pedido: '¿Eliminar este registro de la agenda?',
        confirm_eliminar_prod_inicio: '¿Eliminar "',
        confirm_eliminar_prod_fin: '" del catálogo?',
        error_nombre_precio: 'Ingresá un nombre válido y un precio mayor o igual a 0.',
        exito_guardar_prod: 'Producto guardado en el catálogo.',
        error_guardar_prod: 'Error al guardar el producto:',
        footer_texto: '© 2026 InfoSys - Agenda y Gestión de Impresión 3D'
    },
    en: {
        nav_config: 'Settings',
        verificando_acceso: 'Verifying administrator credentials...',
        ver_catalogo: 'View Catalog',
        cerrar_sesion: 'Sign Out',
        agenda_titulo: 'Orders & 3D Prints Schedule',
        agenda_subtitulo: 'Manage statuses, contact via WhatsApp, or delete completed records.',
        buscar_label: 'Search:',
        buscar_pedido_placeholder: 'Client, phone, or product...',
        buscar_prod_placeholder: 'Name, category, or detail...',
        estado_label: 'Status:',
        categoria_filtro_label: 'Category:',
        todas_categorias: 'All categories',
        estado_todos: 'All',
        estado_pendiente: 'Pending',
        estado_proceso: 'In progress',
        estado_listo: 'Ready',
        estado_entregado: 'Delivered',
        estado_activos: 'Active',
        estado_pausados: 'Paused',
        cargando_agenda: 'Loading schedule...',
        cargando_productos: 'Loading products...',
        agregar_prod_titulo: 'Add Product to Catalog',
        agregar_prod_subtitulo: 'Fill in the details, assign a category, and upload a product image.',
        label_nombre_prod: 'Product Name',
        placeholder_nombre_prod: 'E.g. Articulated headphone stand',
        label_categoria_prod: 'Category',
        placeholder_categoria_prod: 'E.g. Stands',
        label_desc_prod: 'Description',
        placeholder_desc_prod: 'Details, material (PLA/PETG), dimensions, or compatibility...',
        label_precio_prod: 'Price ($)',
        label_imagen_prod: 'Image',
        label_activo_prod: 'Publish product as active in catalog immediately',
        btn_guardar_prod: 'Save Product',
        btn_guardando: 'Saving...',
        lista_prod_titulo: 'Catalog Products',
        lista_prod_subtitulo: 'Filter by text, category, or status; edit, pause, or delete items.',
        modal_editar_titulo: 'Edit Product',
        label_cambiar_imagen: 'Change Image (optional)',
        label_edit_activo: 'Active product (visible in catalog)',
        btn_cancelar: 'Cancel',
        btn_guardar_cambios: 'Save Changes',
        btn_eliminando: 'Deleting...',
        btn_modificar: 'Edit',
        btn_pausar: 'Pause',
        btn_activar: 'Activate',
        btn_eliminar: 'Delete',
        th_cliente: 'Client',
        th_telefono: 'Phone',
        th_pedido: 'Order / Project',
        th_color: 'Color',
        th_estado: 'Status',
        th_acciones: 'Actions',
        th_imagen: 'Image',
        th_producto: 'Product',
        th_categoria: 'Category',
        th_precio: 'Price',
        sin_nombre: 'Unnamed',
        personalizado_prefijo: 'Custom:',
        sin_detalle: 'No details',
        sin_especificar: 'Unspecified',
        sin_categoria: 'General',
        estado_activo_badge: 'Active',
        estado_pausado_badge: 'Paused',
        sin_agenda: 'No schedule records match the current filter.',
        error_agenda: 'Error loading the orders schedule.',
        sin_productos_filtro: 'No products match the selected filters.',
        error_productos: 'Error loading products.',
        no_autorizado: 'Your account does not have administrator permissions.',
        confirm_eliminar_pedido: 'Delete this record from the schedule?',
        confirm_eliminar_prod_inicio: 'Delete "',
        confirm_eliminar_prod_fin: '" from the catalog?',
        error_nombre_precio: 'Enter a valid name and a price greater than or equal to 0.',
        exito_guardar_prod: 'Product saved to the catalog.',
        error_guardar_prod: 'Error saving product:',
        footer_texto: '© 2026 InfoSys - 3D Printing Schedule & Management'
    }
};

let cachePedidos = [];
let cacheProductos = [];
let sesionAutorizada = false;

function obtenerDict() {
    const { lang } = leerPreferenciasUsuario();
    return TEXTOS_ADMIN[lang] || TEXTOS_ADMIN.es;
}

function aplicarIdiomaAdmin() {
    const prefs = aplicarPreferenciasGlobales(TEXTOS_ADMIN);
    const dict = TEXTOS_ADMIN[prefs.lang] || TEXTOS_ADMIN.es;

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const clave = el.getAttribute('data-i18n-placeholder');
        if (clave && dict[clave]) {
            el.setAttribute('placeholder', dict[clave]);
        }
    });

    if (btnCerrarModalEdit) {
        btnCerrarModalEdit.setAttribute('aria-label', dict.btn_cancelar);
    }

    if (sesionAutorizada) {
        sincronizarFiltroCategorias();
        renderizarAgenda();
        renderizarProductosAdmin();
    }
}

function mostrarFeedbackProducto(mensaje, tipo = 'success') {
    if (!productFormFeedback) return;
    productFormFeedback.textContent = mensaje;
    productFormFeedback.className = `feedback-banner feedback-banner--${tipo}`;
    productFormFeedback.hidden = false;
}

function ocultarFeedbackProducto() {
    if (!productFormFeedback) return;
    productFormFeedback.textContent = '';
    productFormFeedback.hidden = true;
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

function construirUrlWhatsAppCliente(telefono, nombre, encargo) {
    const soloDigitos = String(telefono ?? '').replace(/\D+/g, '');
    if (!soloDigitos || soloDigitos.length < 7) {
        return '';
    }

    let numeroWa = soloDigitos;

    if (soloDigitos.startsWith('549')) {
        numeroWa = soloDigitos;
    } else if (soloDigitos.startsWith('54') && soloDigitos.length <= 13) {
        numeroWa = `549${soloDigitos.slice(2)}`;
    } else if (soloDigitos.length <= 10) {
        numeroWa = `549${soloDigitos}`;
    } else {
        numeroWa = soloDigitos;
    }

    const saludo = `Hola ${nombre || 'cliente'}, te escribo desde InfoSys 3D por tu pedido de ${encargo || 'impresión 3D'}.`;
    return `https://wa.me/${numeroWa}?text=${encodeURIComponent(saludo)}`;
}

function extraerRutaStorageDesdeUrl(urlPublica) {
    if (!urlPublica || !BUCKET_PRODUCTOS) return null;
    const marcador = `/object/public/${BUCKET_PRODUCTOS}/`;
    const idx = urlPublica.indexOf(marcador);
    if (idx === -1) return null;
    const rutaConQuery = urlPublica.slice(idx + marcador.length);
    return decodeURIComponent(rutaConQuery.split('?')[0] || '');
}

function obtenerImagenesHuerfanasPendientes() {
    try {
        const raw = localStorage.getItem(STORAGE_HUERFANAS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function guardarImagenesHuerfanasPendientes(rutas) {
    try {
        const unicas = Array.from(new Set((rutas || []).filter(Boolean)));
        localStorage.setItem(STORAGE_HUERFANAS_KEY, JSON.stringify(unicas));
    } catch (err) {
        console.warn('No se pudo actualizar la cola de imágenes pendientes:', err);
    }
}

function encolarImagenHuerfana(ruta) {
    if (!ruta) return;
    const pendientes = obtenerImagenesHuerfanasPendientes();
    pendientes.push(ruta);
    guardarImagenesHuerfanasPendientes(pendientes);
}

async function eliminarRutaStorage(ruta) {
    if (!ruta || !BUCKET_PRODUCTOS) return false;

    const { error } = await supabase.storage
        .from(BUCKET_PRODUCTOS)
        .remove([ruta]);

    if (error) {
        console.warn(`Error de Storage al eliminar "${ruta}":`, error.message || error);
        return false;
    }

    return true;
}

async function limpiarImagenesHuerfanasPendientes() {
    const pendientes = obtenerImagenesHuerfanasPendientes();
    if (pendientes.length === 0) return;

    const restantes = [];
    for (const ruta of pendientes) {
        const borrada = await eliminarRutaStorage(ruta);
        if (!borrada) {
            restantes.push(ruta);
        }
    }
    guardarImagenesHuerfanasPendientes(restantes);
}

async function limpiarImagenProductoDeStorage(urlPublica) {
    const ruta = extraerRutaStorageDesdeUrl(urlPublica);
    if (!ruta) return;

    const borrada = await eliminarRutaStorage(ruta);
    if (!borrada) {
        encolarImagenHuerfana(ruta);
    }
}

function mostrarErrorModalEdit(mensaje) {
    if (!editProductError) return;
    if (!mensaje) {
        editProductError.textContent = '';
        editProductError.hidden = true;
        return;
    }
    editProductError.textContent = mensaje;
    editProductError.hidden = false;
}

function abrirModalEdicion(producto) {
    if (!editProductModal || !producto) return;
    const dict = obtenerDict();
    mostrarErrorModalEdit('');

    editProdId.value = producto.id;
    editProdImagenActual.value = producto.imagen_url || '';
    editNombreProd.value = producto.nombre || '';
    editCategoriaProd.value = producto.categoria || dict.sin_categoria;
    editDescProd.value = producto.descripcion || '';
    editPrecioProd.value = producto.precio ?? 0;
    editActivoProd.checked = Boolean(producto.activo);
    if (editImagenProd) {
        editImagenProd.value = '';
    }

    editProductModal.hidden = false;
    setTimeout(() => editNombreProd?.focus(), 0);
}

function cerrarModalEdicion() {
    if (!editProductModal) return;
    editProductModal.hidden = true;
    editProductForm?.reset();
    mostrarErrorModalEdit('');
}

function validarInputArchivoImagen(inputElement) {
    const archivos = inputElement?.files;
    if (!archivos || archivos.length === 0) {
        return { ok: false, error: 'Seleccioná una imagen para el producto.' };
    }

    if (archivos.length > 1) {
        return { ok: false, error: 'Solo se permite subir una imagen por producto.' };
    }

    const archivo = archivos[0];
    if (!FORMATOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
        return { ok: false, error: 'Formato no permitido. Usá JPG, PNG o WEBP.' };
    }

    if (archivo.size <= 0) {
        return { ok: false, error: 'El archivo seleccionado está vacío.' };
    }

    if (archivo.size > MAX_PESO_IMAGEN_BYTES) {
        return { ok: false, error: 'La imagen supera el límite máximo de 5 MB.' };
    }

    return { ok: true, archivo };
}

function comprimirImagen(archivo, maxAncho = 1200, calidad = 0.8) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        const imagen = new Image();

        lector.onload = () => {
            imagen.src = lector.result;
        };
        lector.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));

        imagen.onload = () => {
            if (!imagen.width || !imagen.height) {
                reject(new Error('El archivo no contiene dimensiones de imagen válidas.'));
                return;
            }

            if (imagen.width > MAX_DIMENSION_PX || imagen.height > MAX_DIMENSION_PX) {
                reject(new Error(`Las dimensiones máximas permitidas son ${MAX_DIMENSION_PX}x${MAX_DIMENSION_PX} píxeles.`));
                return;
            }

            let ancho = imagen.width;
            let alto = imagen.height;

            if (ancho > maxAncho) {
                alto = Math.round((alto * maxAncho) / ancho);
                ancho = maxAncho;
            }

            const canvas = document.createElement('canvas');
            canvas.width = ancho;
            canvas.height = alto;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                reject(new Error('No se pudo procesar la imagen.'));
                return;
            }

            ctx.drawImage(imagen, 0, 0, ancho, alto);
            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        reject(new Error('No se pudo comprimir la imagen.'));
                        return;
                    }
                    resolve(blob);
                },
                'image/jpeg',
                calidad
            );
        };

        imagen.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
        lector.readAsDataURL(archivo);
    });
}

async function subirImagenProducto(archivo) {
    if (!archivo || !FORMATOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
        throw new Error('Formato de imagen no válido. Solo se aceptan JPG, PNG y WEBP.');
    }

    if (archivo.size <= 0 || archivo.size > MAX_PESO_IMAGEN_BYTES) {
        throw new Error('El tamaño de la imagen debe ser mayor a 0 y menor o igual a 5 MB.');
    }

    const blobComprimido = await comprimirImagen(archivo);
    const nombreArchivo = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const rutaArchivo = `catalogo/${nombreArchivo}`;

    const { error: uploadError } = await supabase.storage
        .from(BUCKET_PRODUCTOS)
        .upload(rutaArchivo, blobComprimido, {
            contentType: 'image/jpeg',
            cacheControl: '31536000',
            upsert: false
        });

    if (uploadError) {
        throw uploadError;
    }

    const { data: urlData } = supabase.storage
        .from(BUCKET_PRODUCTOS)
        .getPublicUrl(rutaArchivo);

    if (!urlData?.publicUrl) {
        throw new Error('No se pudo obtener la URL pública de la imagen.');
    }

    return urlData.publicUrl;
}

if (btnCerrarModalEdit) {
    btnCerrarModalEdit.addEventListener('click', cerrarModalEdicion);
}

if (btnCancelarEdit) {
    btnCancelarEdit.addEventListener('click', cerrarModalEdicion);
}

if (editProductModal) {
    editProductModal.addEventListener('click', (e) => {
        if (e.target === editProductModal) {
            cerrarModalEdicion();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editProductModal && !editProductModal.hidden) {
        cerrarModalEdicion();
    }
});

async function redirigirALogin() {
    try {
        await supabase.auth.signOut();
    } finally {
        window.location.replace('./login.html');
    }
}

async function verificarSesion() {
    const dict = obtenerDict();

    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session?.user) {
            await redirigirALogin();
            return;
        }

        const autorizado = await usuarioEsAdmin(session.user.id);
        if (!autorizado) {
            if (authGuardStatus) {
                authGuardStatus.innerHTML = `<p class="status-message--error">${escaparTexto(dict.no_autorizado)}</p>`;
            }
            await redirigirALogin();
            return;
        }

        sesionAutorizada = true;
        if (authGuardStatus) authGuardStatus.hidden = true;
        if (adminMain) adminMain.hidden = false;

        await Promise.all([
            cargarAgenda(),
            cargarProductosAdmin(),
            limpiarImagenesHuerfanasPendientes()
        ]);
    } catch (err) {
        console.error('Error al verificar sesión:', err);
        await redirigirALogin();
    }
}

if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
        await redirigirALogin();
    });
}

/* ================= AGENDA ================= */

function renderizarAgenda() {
    if (!agendaList) return;

    const dict = obtenerDict();
    const estadoFiltro = filtroEstado ? filtroEstado.value : 'todos';
    const consulta = normalizarTexto(buscarPedidoInput ? buscarPedidoInput.value : '');

    const filtrados = cachePedidos.filter((item) => {
        const coincideEstado = estadoFiltro === 'todos' || item.estado === estadoFiltro;
        if (!coincideEstado) return false;

        if (!consulta) return true;

        const encargo = item.es_personalizado
            ? `personalizado ${item.detalle_personalizado || ''}`
            : (item.producto || '');
        const textoBuscable = normalizarTexto(
            `${item.nombre || ''} ${item.apellido || ''} ${item.telefono || ''} ${encargo} ${item.color || ''} ${item.estado || ''}`
        );
        return textoBuscable.includes(consulta);
    });

    if (filtrados.length === 0) {
        agendaList.innerHTML = `<p class="status-message">${escaparTexto(dict.sin_agenda)}</p>`;
        return;
    }

    const filasHtml = filtrados.map((item) => {
        const idSeguro = escaparTexto(item.id);
        const nombreCompleto = `${item.nombre || ''} ${item.apellido || ''}`.trim();
        const clienteSeguro = escaparTexto(nombreCompleto || dict.sin_nombre);
        const telefonoSeguro = escaparTexto(item.telefono || '-');

        const encargoTexto = item.es_personalizado
            ? `${dict.personalizado_prefijo} ${item.detalle_personalizado || dict.sin_detalle}`
            : (item.producto || dict.sin_especificar);
        const encargoSeguro = escaparTexto(encargoTexto);
        const colorSeguro = escaparTexto(item.color || '-');

        const urlWa = construirUrlWhatsAppCliente(
            item.telefono,
            item.nombre,
            item.producto || (item.es_personalizado ? 'proyecto personalizado' : 'impresión 3D')
        );

        const botonWaHtml = urlWa
            ? `<a href="${escaparTexto(urlWa)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">WhatsApp</a>`
            : `<span class="btn-whatsapp btn-whatsapp--disabled" aria-disabled="true">WhatsApp</span>`;

        const opcionesEstado = ESTADOS_VALIDOS.map((estadoOp) => {
            const selected = item.estado === estadoOp ? ' selected' : '';
            return `<option value="${estadoOp}"${selected}>${estadoOp}</option>`;
        }).join('');

        return `
            <tr>
                <td data-label="${escaparTexto(dict.th_cliente)}">${clienteSeguro}</td>
                <td data-label="${escaparTexto(dict.th_telefono)}">${telefonoSeguro}</td>
                <td data-label="${escaparTexto(dict.th_pedido)}">${encargoSeguro}</td>
                <td data-label="${escaparTexto(dict.th_color)}">${colorSeguro}</td>
                <td data-label="${escaparTexto(dict.th_estado)}">
                    <select class="status-select" data-id="${idSeguro}" aria-label="${escaparTexto(dict.th_estado)} - ${clienteSeguro}">
                        ${opcionesEstado}
                    </select>
                </td>
                <td data-label="${escaparTexto(dict.th_acciones)}">
                    <div class="actions-cell">
                        ${botonWaHtml}
                        <button type="button" class="btn-delete btn-delete-order" data-id="${idSeguro}">${escaparTexto(dict.btn_eliminar)}</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    agendaList.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>${escaparTexto(dict.th_cliente)}</th>
                    <th>${escaparTexto(dict.th_telefono)}</th>
                    <th>${escaparTexto(dict.th_pedido)}</th>
                    <th>${escaparTexto(dict.th_color)}</th>
                    <th>${escaparTexto(dict.th_estado)}</th>
                    <th class="th-actions-right">${escaparTexto(dict.th_acciones)}</th>
                </tr>
            </thead>
            <tbody>
                ${filasHtml}
            </tbody>
        </table>
    `;
}

async function cargarAgenda() {
    if (!agendaList) return;
    const dict = obtenerDict();

    try {
        const { data: pedidos, error } = await supabase
            .from('agenda_pedidos')
            .select('id, nombre, apellido, telefono, producto, color, es_personalizado, detalle_personalizado, estado, created_at')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        cachePedidos = pedidos || [];
        renderizarAgenda();
    } catch (err) {
        console.error('Error al cargar agenda:', err);
        agendaList.innerHTML = `<p class="status-message status-message--error">${escaparTexto(dict.error_agenda)}</p>`;
    }
}

if (filtroEstado) {
    filtroEstado.addEventListener('change', renderizarAgenda);
}

if (buscarPedidoInput) {
    buscarPedidoInput.addEventListener('input', renderizarAgenda);
}

if (agendaList) {
    agendaList.addEventListener('change', async (e) => {
        const selectEstado = e.target.closest('.status-select');
        if (!selectEstado) return;

        const id = selectEstado.getAttribute('data-id');
        const nuevoEstado = selectEstado.value;
        if (!id || !ESTADOS_VALIDOS.includes(nuevoEstado)) return;

        selectEstado.disabled = true;

        try {
            const { error } = await supabase
                .from('agenda_pedidos')
                .update({ estado: nuevoEstado })
                .eq('id', id);

            if (error) {
                throw error;
            }

            const objetivo = cachePedidos.find((p) => String(p.id) === String(id));
            if (objetivo) objetivo.estado = nuevoEstado;
            renderizarAgenda();
        } catch (err) {
            mostrarFeedbackProducto('No se pudo actualizar el estado: ' + (err.message || err), 'error');
            selectEstado.disabled = false;
        }
    });

    agendaList.addEventListener('click', async (e) => {
        const botonEliminar = e.target.closest('.btn-delete-order');
        if (!botonEliminar) return;

        const dict = obtenerDict();
        const id = botonEliminar.getAttribute('data-id');
        if (!id) return;

        if (!confirm(dict.confirm_eliminar_pedido)) {
            return;
        }

        botonEliminar.disabled = true;
        botonEliminar.textContent = dict.btn_eliminando;

        try {
            const { error } = await supabase
                .from('agenda_pedidos')
                .delete()
                .eq('id', id);

            if (error) {
                throw error;
            }

            cachePedidos = cachePedidos.filter((p) => String(p.id) !== String(id));
            renderizarAgenda();
        } catch (err) {
            mostrarFeedbackProducto('Error al eliminar el registro: ' + (err.message || err), 'error');
            botonEliminar.disabled = false;
            botonEliminar.textContent = dict.btn_eliminar;
        }
    });
}

/* ================= PRODUCTOS + CATEGORÍAS + BUSCADOR ================= */

function sincronizarFiltroCategorias() {
    if (!filtroCategoriaSelect) return;

    const dict = obtenerDict();
    const seleccionActual = filtroCategoriaSelect.value || 'todas';
    const categoriasUnicas = Array.from(
        new Set(
            cacheProductos
                .map((p) => String(p.categoria || '').trim())
                .filter(Boolean)
        )
    ).sort((a, b) => a.localeCompare(b, 'es'));

    filtroCategoriaSelect.innerHTML = `<option value="todas">${escaparTexto(dict.todas_categorias)}</option>`;
    categoriasUnicas.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        if (cat === seleccionActual) {
            opt.selected = true;
        }
        filtroCategoriaSelect.appendChild(opt);
    });
}

function renderizarProductosAdmin() {
    if (!adminProductList) return;

    const dict = obtenerDict();
    const consulta = normalizarTexto(buscarProductoInput ? buscarProductoInput.value : '');
    const categoriaFiltro = filtroCategoriaSelect ? filtroCategoriaSelect.value : 'todas';
    const estadoFiltro = filtroEstadoProdSelect ? filtroEstadoProdSelect.value : 'todos';

    const filtrados = cacheProductos.filter((prod) => {
        const catProd = String(prod.categoria || '').trim();
        const coincideCategoria = categoriaFiltro === 'todas' || catProd === categoriaFiltro;
        if (!coincideCategoria) return false;

        if (estadoFiltro === 'activos' && !prod.activo) return false;
        if (estadoFiltro === 'pausados' && prod.activo) return false;

        if (!consulta) return true;

        const textoBuscable = normalizarTexto(
            `${prod.nombre || ''} ${catProd} ${prod.descripcion || ''}`
        );
        return textoBuscable.includes(consulta);
    });

    if (filtrados.length === 0) {
        adminProductList.innerHTML = `<p class="status-message">${escaparTexto(dict.sin_productos_filtro)}</p>`;
        return;
    }

    const filasHtml = filtrados.map((prod) => {
        const idSeguro = escaparTexto(prod.id);
        const nombreSeguro = escaparTexto(prod.nombre || dict.sin_nombre);
        const categoriaTexto = String(prod.categoria || '').trim() || dict.sin_categoria;
        const categoriaSegura = escaparTexto(categoriaTexto);
        const descripcionSegura = escaparTexto(prod.descripcion || '');
        const imagenSrc = escaparTexto(prod.imagen_url || '');

        const precioFormateado = Number(prod.precio || 0).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        const estadoClase = prod.activo ? 'status-active' : 'status-paused';
        const estadoTexto = prod.activo ? dict.estado_activo_badge : dict.estado_pausado_badge;
        const textoBotonPausa = prod.activo ? dict.btn_pausar : dict.btn_activar;

        const miniaturaHtml = imagenSrc
            ? `<img src="${imagenSrc}" alt="${nombreSeguro}" class="prod-thumb" loading="lazy">`
            : `<span class="status-message">-</span>`;

        return `
            <tr>
                <td data-label="${escaparTexto(dict.th_imagen)}">${miniaturaHtml}</td>
                <td data-label="${escaparTexto(dict.th_producto)}">
                    <strong>${nombreSeguro}</strong>
                    ${descripcionSegura ? `<div class="section-subtitle prod-desc-inline">${descripcionSegura}</div>` : ''}
                </td>
                <td data-label="${escaparTexto(dict.th_categoria)}"><span class="category-badge">${categoriaSegura}</span></td>
                <td data-label="${escaparTexto(dict.th_precio)}" class="price-cell">$${precioFormateado}</td>
                <td data-label="${escaparTexto(dict.th_estado)}"><span class="status-badge ${estadoClase}">${escaparTexto(estadoTexto)}</span></td>
                <td data-label="${escaparTexto(dict.th_acciones)}">
                    <div class="actions-cell">
                        <button type="button" class="btn-edit btn-edit-product" data-id="${idSeguro}">${escaparTexto(dict.btn_modificar)}</button>
                        <button type="button" class="btn-pause btn-toggle-product" data-id="${idSeguro}">${escaparTexto(textoBotonPausa)}</button>
                        <button type="button" class="btn-delete btn-delete-product" data-id="${idSeguro}">${escaparTexto(dict.btn_eliminar)}</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    adminProductList.innerHTML = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>${escaparTexto(dict.th_imagen)}</th>
                    <th>${escaparTexto(dict.th_producto)}</th>
                    <th>${escaparTexto(dict.th_categoria)}</th>
                    <th>${escaparTexto(dict.th_precio)}</th>
                    <th>${escaparTexto(dict.th_estado)}</th>
                    <th class="th-actions-right">${escaparTexto(dict.th_acciones)}</th>
                </tr>
            </thead>
            <tbody>
                ${filasHtml}
            </tbody>
        </table>
    `;
}

async function cargarProductosAdmin() {
    if (!adminProductList) return;
    const dict = obtenerDict();

    try {
        const { data: productos, error } = await supabase
            .from('productos')
            .select('id, nombre, descripcion, categoria, precio, imagen_url, activo, created_at')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        cacheProductos = productos || [];
        sincronizarFiltroCategorias();
        renderizarProductosAdmin();
    } catch (err) {
        console.error('Error al cargar productos en administración:', err);
        adminProductList.innerHTML = `<p class="status-message status-message--error">${escaparTexto(dict.error_productos)}</p>`;
    }
}

if (buscarProductoInput) {
    buscarProductoInput.addEventListener('input', renderizarProductosAdmin);
}

if (filtroCategoriaSelect) {
    filtroCategoriaSelect.addEventListener('change', renderizarProductosAdmin);
}

if (filtroEstadoProdSelect) {
    filtroEstadoProdSelect.addEventListener('change', renderizarProductosAdmin);
}

if (adminProductList) {
    adminProductList.addEventListener('click', async (e) => {
        const dict = obtenerDict();

        const botonEditar = e.target.closest('.btn-edit-product');
        if (botonEditar) {
            const id = botonEditar.getAttribute('data-id');
            const producto = cacheProductos.find((p) => String(p.id) === String(id));
            if (producto) {
                abrirModalEdicion(producto);
            }
            return;
        }

        const botonPausar = e.target.closest('.btn-toggle-product');
        if (botonPausar) {
            const id = botonPausar.getAttribute('data-id');
            const producto = cacheProductos.find((p) => String(p.id) === String(id));
            if (!producto) return;

            const nuevoEstado = !Boolean(producto.activo);
            botonPausar.disabled = true;

            try {
                const { error } = await supabase
                    .from('productos')
                    .update({ activo: nuevoEstado })
                    .eq('id', id);

                if (error) {
                    throw error;
                }

                producto.activo = nuevoEstado;
                renderizarProductosAdmin();
            } catch (err) {
                mostrarFeedbackProducto('No se pudo cambiar el estado del producto: ' + (err.message || err), 'error');
                botonPausar.disabled = false;
            }
            return;
        }

        const botonEliminar = e.target.closest('.btn-delete-product');
        if (botonEliminar) {
            const id = botonEliminar.getAttribute('data-id');
            if (!id) return;

            const producto = cacheProductos.find((p) => String(p.id) === String(id));
            const nombreConfirm = producto?.nombre || dict.sin_nombre;
            if (!confirm(`${dict.confirm_eliminar_prod_inicio}${nombreConfirm}${dict.confirm_eliminar_prod_fin}`)) {
                return;
            }

            botonEliminar.disabled = true;
            botonEliminar.textContent = dict.btn_eliminando;

            const urlImagenAnterior = producto?.imagen_url || '';

            try {
                const { error: dbError } = await supabase
                    .from('productos')
                    .delete()
                    .eq('id', id);

                if (dbError) {
                    throw dbError;
                }

                cacheProductos = cacheProductos.filter((p) => String(p.id) !== String(id));
                sincronizarFiltroCategorias();
                renderizarProductosAdmin();

                if (urlImagenAnterior) {
                    await limpiarImagenProductoDeStorage(urlImagenAnterior);
                }
            } catch (err) {
                console.error('Error al eliminar producto de la base de datos:', err);
                mostrarFeedbackProducto('Error al eliminar producto: ' + (err.message || err), 'error');
                botonEliminar.disabled = false;
                botonEliminar.textContent = dict.btn_eliminar;
            }
        }
    });
}

if (editProductForm) {
    editProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const dict = obtenerDict();
        const id = editProdId?.value;
        const nombre = editNombreProd?.value.trim() || '';
        const categoria = editCategoriaProd?.value.trim() || dict.sin_categoria;
        const descripcion = editDescProd?.value.trim() || '';
        const precio = parseFloat(editPrecioProd?.value || '');
        const activo = Boolean(editActivoProd?.checked);
        const imagenActual = editProdImagenActual?.value || '';
        const tieneNuevaImagen = Boolean(editImagenProd?.files && editImagenProd.files.length > 0);

        if (!id) {
            mostrarErrorModalEdit('No se encontró el ID del producto.');
            return;
        }

        if (!nombre || Number.isNaN(precio) || precio < 0) {
            mostrarErrorModalEdit(dict.error_nombre_precio);
            return;
        }

        let archivoNuevaImagen = null;
        if (tieneNuevaImagen) {
            const validacionImg = validarInputArchivoImagen(editImagenProd);
            if (!validacionImg.ok) {
                mostrarErrorModalEdit(validacionImg.error);
                return;
            }
            archivoNuevaImagen = validacionImg.archivo;
        }

        mostrarErrorModalEdit('');

        if (btnGuardarEdicion) {
            btnGuardarEdicion.disabled = true;
            btnGuardarEdicion.textContent = dict.btn_guardando;
        }

        try {
            let imagenUrlFinal = imagenActual;

            if (archivoNuevaImagen) {
                imagenUrlFinal = await subirImagenProducto(archivoNuevaImagen);
            }

            const { error: updateError } = await supabase
                .from('productos')
                .update({
                    nombre,
                    categoria,
                    descripcion,
                    precio,
                    activo,
                    imagen_url: imagenUrlFinal
                })
                .eq('id', id);

            if (updateError) {
                if (archivoNuevaImagen && imagenUrlFinal !== imagenActual) {
                    await limpiarImagenProductoDeStorage(imagenUrlFinal);
                }
                throw updateError;
            }

            cerrarModalEdicion();
            await cargarProductosAdmin();

            if (archivoNuevaImagen && imagenActual && imagenActual !== imagenUrlFinal) {
                await limpiarImagenProductoDeStorage(imagenActual);
            }
        } catch (err) {
            console.error('Error al modificar producto:', err);
            mostrarErrorModalEdit('Error al modificar: ' + (err.message || err));
        } finally {
            if (btnGuardarEdicion) {
                btnGuardarEdicion.disabled = false;
                btnGuardarEdicion.textContent = dict.btn_guardar_cambios;
            }
        }
    });
}

if (productForm) {
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        ocultarFeedbackProducto();

        const dict = obtenerDict();
        const nombre = document.getElementById('nombre-prod')?.value.trim() || '';
        const categoria = document.getElementById('categoria-prod')?.value.trim() || dict.sin_categoria;
        const descripcion = document.getElementById('desc-prod')?.value.trim() || '';
        const precio = parseFloat(document.getElementById('precio-prod')?.value || '');
        const activo = Boolean(document.getElementById('activo-prod')?.checked ?? true);
        const inputImagen = document.getElementById('imagen-prod');

        if (!nombre || Number.isNaN(precio) || precio < 0) {
            mostrarFeedbackProducto(dict.error_nombre_precio, 'error');
            return;
        }

        const validacionImg = validarInputArchivoImagen(inputImagen);
        if (!validacionImg.ok) {
            mostrarFeedbackProducto(validacionImg.error, 'error');
            return;
        }

        if (btnGuardar) {
            btnGuardar.disabled = true;
            btnGuardar.textContent = dict.btn_guardando;
        }

        let imagen_url = '';

        try {
            imagen_url = await subirImagenProducto(validacionImg.archivo);

            const { error: insertError } = await supabase
                .from('productos')
                .insert([
                    {
                        nombre,
                        categoria,
                        descripcion,
                        precio,
                        imagen_url,
                        activo
                    }
                ]);

            if (insertError) {
                await limpiarImagenProductoDeStorage(imagen_url);
                throw insertError;
            }

            mostrarFeedbackProducto(dict.exito_guardar_prod, 'success');
            productForm.reset();
            const checkActivo = document.getElementById('activo-prod');
            if (checkActivo) checkActivo.checked = true;
            await cargarProductosAdmin();
        } catch (err) {
            console.error('Error al guardar producto:', err);
            mostrarFeedbackProducto(`${dict.error_guardar_prod} ${err.message || err}`, 'error');
        } finally {
            if (btnGuardar) {
                btnGuardar.disabled = false;
                btnGuardar.textContent = dict.btn_guardar_prod;
            }
        }
    });
}

window.addEventListener('storage', (e) => {
    if (e.key === 'infosys_preferencias_usuario') {
        aplicarIdiomaAdmin();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    aplicarIdiomaAdmin();
    await verificarSesion();
});