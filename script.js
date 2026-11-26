'use strict';

const whatsappNumber = '5521991984365';
const validPages = new Set(['inicio', 'orcamento', 'portfolio', 'sobre']);
const projectImageCounts = [5, 7, 3, 10, 20, 9, 3, 14, 7, 11, 6, 9, 4, 3, 5];

function formatCurrency(value) {
    return value.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function readNumber(input, fallback = 0) {
    const value = Number.parseFloat(input?.value);
    return Number.isFinite(value) ? value : fallback;
}

function getSelectedServices() {
    return [...document.querySelectorAll('.servico-row')]
        .filter(row => row.querySelector('.servico-checkbox')?.checked)
        .map(row => {
            const checkbox = row.querySelector('.servico-checkbox');
            const label = row.querySelector('label');
            const name = label?.textContent.trim().replace(/\s+/g, ' ') || 'Serviço';
            const quantity = Math.max(1, readNumber(row.querySelector('.quantidade'), 1));
            const price = Math.max(0, readNumber(row.querySelector('.preco')));

            return {
                key: checkbox.dataset.key || '',
                name,
                quantity,
                price,
                note: row.querySelector('.observacao')?.value.trim() || '',
                subtotal: quantity * price
            };
        });
}

function calculateTotal() {
    const total = getSelectedServices()
        .reduce((sum, service) => sum + service.subtotal, 0);
    const totalElement = document.getElementById('total');

    if (totalElement) {
        totalElement.textContent = formatCurrency(total);
    }

    document.querySelectorAll('[data-total-orcamento], .total-orcamento')
        .forEach(element => {
            element.textContent = `R$ ${formatCurrency(total)}`;
        });

    return total;
}

function requestQuote() {
    const services = getSelectedServices();

    if (services.length === 0) {
        window.alert('Selecione pelo menos um serviço para solicitar um orçamento.');
        return;
    }

    const total = calculateTotal();
    const lines = services.map(service => {
        const price = service.price > 0
            ? `R$ ${formatCurrency(service.subtotal)}`
            : 'valor a combinar';
        const note = service.note ? ` — ${service.note}` : '';

        return `• ${service.name} (qtd. ${service.quantity}): ${price}${note}`;
    });

    lines.push(
        `Total estimado: ${total > 0 ? `R$ ${formatCurrency(total)}` : 'a combinar'}`
    );

    const message = [
        'Olá, Brenno! Gostaria de solicitar um orçamento:',
        '',
        ...lines
    ].join('\n');

    window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
    );
}

function renderPortfolio() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;

    grid.innerHTML = projectImageCounts.map((imageCount, index) => {
        const projectNumber = index + 1;
        const folder = `imagens/Portfolio/Projeto ${projectNumber}`;
        const firstImage = `${folder}/p${projectNumber} img 1.png`;
        const gallery = Array.from({ length: imageCount }, (_, imageIndex) => {
            const imageNumber = imageIndex + 1;
            const source = `${folder}/p${projectNumber} img ${imageNumber}.png`;

            return `
                <a class="project-thumbnail" href="${source}" target="_blank" rel="noopener noreferrer">
                    <img src="${source}" alt="Projeto ${projectNumber}, imagem ${imageNumber}" loading="lazy">
                </a>
            `;
        }).join('');

        return `
            <article class="project-card">
                <a class="project-cover" href="${firstImage}" target="_blank" rel="noopener noreferrer">
                    <img src="${firstImage}" alt="Capa do projeto ${projectNumber}" loading="lazy">
                </a>
                <div class="project-card-content">
                    <div class="project-card-heading">
                        <h2>Projeto ${String(projectNumber).padStart(2, '0')}</h2>
                        <span>${imageCount} ${imageCount === 1 ? 'imagem' : 'imagens'}</span>
                    </div>
                    <details class="project-gallery">
                        <summary>Ver imagens do projeto</summary>
                        <div class="project-images">${gallery}</div>
                    </details>
                </div>
            </article>
        `;
    }).join('');
}

function pageFromLocation() {
    const path = window.location.pathname.replace(/\/+$/, '');
    const route = path.split('/').pop();

    if (validPages.has(route)) return route;

    const legacyHash = window.location.hash.slice(1);
    return validPages.has(legacyHash) ? legacyHash : 'inicio';
}

function showPage(page, { updateHistory = false, scroll = true } = {}) {
    const pageId = validPages.has(page) ? page : 'inicio';

    document.querySelectorAll('main .page').forEach(section => {
        section.classList.toggle('active', section.id === pageId);
    });

    document.querySelectorAll('.site-header nav a').forEach(link => {
        const route = link.getAttribute('href')?.replace(/^\/|\/$/g, '') || 'inicio';
        const active = (route || 'inicio') === pageId;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });

    if (updateHistory) {
        const url = pageId === 'inicio' ? '/' : `/${pageId}`;
        window.history.pushState({ page: pageId }, '', url);
    }

    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
    renderPortfolio();
    calculateTotal();
    showPage(pageFromLocation(), { scroll: false });

    document.addEventListener('input', event => {
        if (event.target.matches('.quantidade, .preco')) calculateTotal();
    });

    document.addEventListener('change', event => {
        if (event.target.matches('.servico-checkbox, .quantidade, .preco')) {
            calculateTotal();
        }
    });

    document.querySelector('.btn-primary')?.addEventListener('click', requestQuote);

    document.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || link.target || link.origin !== window.location.origin) return;

        const path = link.pathname.replace(/\/+$/, '');
        const route = path.split('/').pop() || 'inicio';
        if (!validPages.has(route) && path !== '') return;
        if (link.hash && !validPages.has(link.hash.slice(1))) return;

        event.preventDefault();
        showPage(path === '' ? 'inicio' : route, { updateHistory: true });
    });

    window.addEventListener('popstate', () => {
        showPage(pageFromLocation(), { scroll: false });
    });

    window.addEventListener('load', () => {
        document.getElementById('page-loader')?.classList.add('page-loader-done');
    });

    window.setTimeout(() => {
        document.getElementById('page-loader')?.classList.add('page-loader-done');
    }, 1200);
});
