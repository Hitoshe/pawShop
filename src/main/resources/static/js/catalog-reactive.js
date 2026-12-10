document.addEventListener('DOMContentLoaded', () => {
    const filterForm = document.getElementById('filterForm');
    const grid = document.getElementById('products-grid');
    const countLabel = document.getElementById('product-count');
    const sortBySelect = document.getElementById('sortBySelector');
    const directionSelect = document.getElementById('directionSelector');
    if (!filterForm) return;

    let currentPage = 1;
    const pageSize = 12;

    async function fetchProducts(page = currentPage) {
        currentPage = page;
        const params = new URLSearchParams();

        const searchInput = filterForm.querySelector('[name="search"]');
        const minPriceInput = filterForm.querySelector('[name="minPrice"]');
        const maxPriceInput = filterForm.querySelector('[name="maxPrice"]');
        const ratingsCheckboxes = filterForm.querySelectorAll('[name="ratings"]:checked');

        if (searchInput && searchInput.value.trim()) params.append('search', searchInput.value.trim());
        if (minPriceInput && minPriceInput.value) params.append('min_price', minPriceInput.value.replace(',', '.'));
        if (maxPriceInput && maxPriceInput.value) params.append('max_price', maxPriceInput.value.replace(',', '.'));
        if (ratingsCheckboxes.length > 0) {
            const ratings = Array.from(ratingsCheckboxes).map(cb => parseInt(cb.value, 10));
            params.append('min_rating', Math.min(...ratings));
        }
        if (sortBySelect) params.append('sort_by', sortBySelect.value);
        if (directionSelect) params.append('order', directionSelect.value);
        params.append('page', currentPage);
        params.append('limit', pageSize);

        const url = `/api/products?${params.toString()}`;
        grid.style.opacity = '0.5';

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();
            renderProducts(data.items, data.meta);
            renderPagination(data.meta);
        } catch (e) {
            console.error(e);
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
        if (!grid) return;
        grid.innerHTML = '';

        if (!items || items.length === 0) {
            grid.innerHTML = `<p class="empty">${document.documentElement.lang === 'ru' ? 'Товары не найдены' : 'No products found'}</p>`;
            if (countLabel) countLabel.innerText = '0 products';
            return;
        }

        items.forEach(product => {
            const image = product.images && product.images.length > 0 ? product.images[0] : '/images/placeholder.png';
            grid.innerHTML += `
                <div class="product-card">
                    <a href="/product/${product.id}">
                        <img src="${image}" alt="${product.title}" class="product-img">
                    </a>
                    <div class="product-info">
                        <h3 class="product-title">
                            <a href="/product/${product.id}">${product.title}</a>
                        </h3>
                        <p class="product-desc">${product.description ? product.description.substring(0, 100) : ''}...</p>
                        <div class="product-meta">
                            <span class="product-price">$${product.price.toFixed(2)}</span>
                            <span class="product-rating">★ ${product.rating.toFixed(1)}</span>
                        </div>
                        <button class="btn add-to-cart-btn" onclick="addToCart(${product.id})">
                            ${document.documentElement.lang === 'ru' ? 'В корзину' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            `;
        });

        if (countLabel && meta) {
            countLabel.innerText = `${meta.total_items} products`;
        }
    }

    filterForm.addEventListener('input', (e) => {
        if (e.target.type === 'text') {
            clearTimeout(window.filterTimer);
            window.filterTimer = setTimeout(fetchProducts, 500);
        } else {
            fetchProducts();
        }
    });

    if (sortBySelect) sortBySelect.addEventListener('change', fetchProducts);
    if (directionSelect) directionSelect.addEventListener('change', fetchProducts);

    fetchProducts();
});