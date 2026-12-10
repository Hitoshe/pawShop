document.addEventListener('DOMContentLoaded', () => {
    const filterForm = document.getElementById('filterForm');
    const grid = document.getElementById('products-grid');
    const countLabel = document.getElementById('product-count');
    const sortBySelect = document.getElementById('sortBySelector');
    const directionSelect = document.getElementById('directionSelector');
    if (!filterForm || !grid) return;

    let currentPage = 1;
    const pageSize = 12;
    let priceFilterTouched = false;

    async function fetchProducts(page = currentPage) {
        currentPage = page;
        const params = new URLSearchParams();

        const searchInput = filterForm.querySelector('[name="search"]');
        const minPriceInput = filterForm.querySelector('[name="minPrice"]');
        const maxPriceInput = filterForm.querySelector('[name="maxPrice"]');
        const ratingsCheckboxes = filterForm.querySelectorAll('[name="ratings"]:checked');

        const category = new URLSearchParams(window.location.search).get('category');
        if (category) params.append('category', category);
        if (searchInput && searchInput.value.trim()) params.append('search', searchInput.value.trim());
        if (priceFilterTouched) {
            if (minPriceInput && minPriceInput.value.trim()) {
                params.append('min_price', minPriceInput.value.replace(',', '.'));
            }
            if (maxPriceInput && maxPriceInput.value.trim()) {
                params.append('max_price', maxPriceInput.value.replace(',', '.'));
            }
        }
        if (ratingsCheckboxes.length > 0) {
            const ratings = Array.from(ratingsCheckboxes).map(cb => parseInt(cb.value, 10));
            params.append('min_rating', Math.min(...ratings));
        }
        if (sortBySelect && sortBySelect.value && sortBySelect.value !== 'name') {
            params.append('sort_by', sortBySelect.value);
        } else if (sortBySelect) {
            params.append('sort_by', 'title');
        }
        if (directionSelect) params.append('order', directionSelect.value);
        params.append('page', currentPage);
        params.append('limit', pageSize);

        grid.style.opacity = '0.5';

        try {
            const response = await fetch(`/api/products?${params.toString()}`);
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();
            renderProducts(data.items, data.meta);
            renderPagination(data.meta);
        } catch (e) {
            console.error(e);
            grid.innerHTML = `<p class="empty">${document.documentElement.lang === 'ru' ? 'Не удалось загрузить товары' : 'Could not load products'}</p>`;
            if (countLabel) countLabel.innerText = '0 products';
        } finally {
            grid.style.opacity = '1';
        }
    }

    function renderPagination(meta) {
        let container = document.getElementById('pagination');
        if (!container) {
            container = document.createElement('div');
            container.id = 'pagination';
            container.className = 'pagination';
            grid.parentElement.appendChild(container);
        }
        container.innerHTML = '';
        if (!meta || meta.total_pages <= 1) return;

        for (let i = 1; i <= meta.total_pages; i++) {
            const btn = document.createElement('button');
            btn.innerText = i;
            btn.className = 'page-btn' + (i === meta.current_page ? ' active' : '');
            btn.onclick = () => {
                fetchProducts(i);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };
            container.appendChild(btn);
        }
    }

    function renderProducts(items, meta) {
        grid.innerHTML = '';

        if (!items || items.length === 0) {
            grid.innerHTML = `<p class="empty">${document.documentElement.lang === 'ru' ? 'Товары не найдены' : 'No products found'}</p>`;
            if (countLabel) countLabel.innerText = '0 products';
            return;
        }

        items.forEach(product => {
            const image = product.images && product.images.length > 0 ? product.images[0] : '';
            const title = escapeHtml(product.title);
            const price = money(product.price);
            grid.innerHTML += `
                <div class="card">
                    <div class="img-wrapper">
                        <a href="/product/${product.id}">
                            <img src="${escapeHtml(image)}" alt="${title}">
                        </a>
                        <span class="price-pill">$${price}</span>
                        <div class="hover-card">
                            <div class="hover-content">
                                <h4>${title}</h4>
                                <div class="rating">${stars(product.rating)}</div>
                                <div class="hover-bottom">
                                    <span class="hover-price">$${price}</span>
                                    <button class="quick-add-btn" type="button" onclick="addToCart(${product.id})">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <circle cx="9" cy="21" r="1"></circle>
                                            <circle cx="20" cy="21" r="1"></circle>
                                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <h4>${title}</h4>
                        <div class="rating">${stars(product.rating)}</div>
                    </div>
                </div>
            `;
        });

        if (countLabel && meta) {
            const count = meta.total_items;
            countLabel.innerText = document.documentElement.lang === 'ru'
                ? `${count} товаров`
                : `${count} products`;
        }
    }

    filterForm.addEventListener('input', (e) => {
        if (e.target.name === 'minPrice' || e.target.name === 'maxPrice') {
            priceFilterTouched = true;
        }
        if (e.target.type === 'text') {
            clearTimeout(window.filterTimer);
            window.filterTimer = setTimeout(() => fetchProducts(1), 500);
        } else {
            fetchProducts(1);
        }
    });

    if (sortBySelect) sortBySelect.addEventListener('change', () => fetchProducts(1));
    if (directionSelect) directionSelect.addEventListener('change', () => fetchProducts(1));

    fetchProducts();
});

function money(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(2) : '0.00';
}

function stars(rating) {
    const value = Number(rating) || 0;
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `<span style="color:${value >= i ? '#FFB800' : '#ccc'}">★</span>`;
    }
    return html;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}
