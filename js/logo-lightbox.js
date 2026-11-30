const LOGO_MODAL_ID = 'logo-lightbox-modal';

function construirModalLogo(src, alt) {
    let modal = document.getElementById(LOGO_MODAL_ID);

    if (!modal) {
        modal = document.createElement('div');
        modal.id = LOGO_MODAL_ID;
        modal.className = 'logo-lightbox-backdrop';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Vista ampliada del logo');
        modal.hidden = true;

        modal.innerHTML = `
            <div class="logo-lightbox-card">
                <button
                    type="button"
                    id="btn-cerrar-logo-lightbox"
                    class="logo-lightbox-close"
                    aria-label="Cerrar imagen del logo"
                    title="Cerrar"
                >&times;</button>
                <div class="logo-lightbox-body">
                    <img id="logo-lightbox-img" src="" alt="">
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    const img = modal.querySelector('#logo-lightbox-img');
    if (img) {
        img.src = src;
        img.alt = alt || 'Logo de InfoSys';
    }

    return modal;
}

function abrirLogoLightbox(src, alt) {
    if (!src) return;
    const modal = construirModalLogo(src, alt);
    modal.hidden = false;
    document.body.classList.add('logo-lightbox-open');

    const btnCerrar = modal.querySelector('#btn-cerrar-logo-lightbox');
    setTimeout(() => btnCerrar?.focus(), 0);
}

function cerrarLogoLightbox() {
    const modal = document.getElementById(LOGO_MODAL_ID);
    if (!modal || modal.hidden) return;

    modal.hidden = true;
    document.body.classList.remove('logo-lightbox-open');

    const img = modal.querySelector('#logo-lightbox-img');
    if (img) {
        img.src = '';
    }
}

document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-logo-lightbox-trigger]');
    if (trigger) {
        event.preventDefault();
        event.stopPropagation();

        const imgEl = trigger.querySelector('img') || trigger;
        const src = trigger.getAttribute('data-logo-src') || imgEl.getAttribute('src') || '';
        const alt = trigger.getAttribute('data-logo-alt') || imgEl.getAttribute('alt') || 'Logo de InfoSys';
        abrirLogoLightbox(src, alt);
        return;
    }

    const modal = document.getElementById(LOGO_MODAL_ID);
    if (!modal || modal.hidden) return;

    if (event.target.closest('#btn-cerrar-logo-lightbox') || event.target === modal) {
        cerrarLogoLightbox();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        cerrarLogoLightbox();
    }
});