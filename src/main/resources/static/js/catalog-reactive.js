document.addEventListener('DOMContentLoaded', () => {
    const filterForm = document.getElementById('filterForm');
    const grid = document.getElementById('products-grid');
    const countLabel = document.getElementById('product-count');
    const sortBySelect = document.getElementById('sortBySelector');
    const directionSelect = document.getElementById('directionSelector');
    if (!filterForm) return;

    async function fetchProducts() {
        const params = new URLSearchParams();

        const formData = new FormData(filterForm);
        formData.forEach((value, key) => {
            if (value) {
                const cleanValue = value.toString().replace(',', '.');
                params.append(key, cleanValue);
            }
        });

        if (sortBySelect) params.append('sort_by', sortBySelect.value);
        if (directionSelect) params.append('order', directionSelect.value);

        const url = `/api/products?${params.toString()}`;
        grid.style.opacity = '0.5';

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Ошибка загрузки каталога');
            const data = await response.json();
            renderProducts(data.items, data.meta);
        } catch (e) {
            console.error(e);
            if (countLabel) countLabel.innerText = '0 products';
        } finally {
            grid.style.opacity = '1';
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