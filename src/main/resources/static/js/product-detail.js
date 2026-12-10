(async () => {
    const pathParts = window.location.pathname.split('/');
    const productId = parseInt(pathParts[pathParts.length - 1], 10);
    if (!productId || isNaN(productId)) return;

    try {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error('Product not found');
        const product = await response.json();

        const setText = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.innerText = value;
        };

        const english = (document.documentElement.lang || '').toLowerCase().startsWith('en');
        setText('product-name', (english && product.titleEn) ? product.titleEn : (product.title || ''));
        setText('product-description', (english && product.descriptionEn) ? product.descriptionEn : (product.description || ''));
        setText('product-price', product.price != null ? `$${Number(product.price).toFixed(2)}` : '—');

        const category = product.category || product.categoryEn || product.categoryRu || '';
        setText('product-category', category);

        window.galleryImages = Array.isArray(product.images)
            ? product.images.filter(Boolean)
            : [];
        if (typeof renderGallery === 'function') renderGallery();

        const dimensions = product.dimensions || product.dimensionsEn || product.dimensionsRu || '';
        const material = product.material || product.materialEn || product.materialRu || '';
        const weight = product.weightLimit || product.weightLimitEn || product.weightLimitRu || '';
        if (dimensions || material || weight) {
            setText('spec-dimensions', dimensions);
            setText('spec-material', material);
            setText('spec-weight', weight);
            const specs = document.getElementById('specs-accordion');
            if (specs) specs.style.display = '';
        }

        const addBtn = document.getElementById('add-to-cart-btn');
        if (addBtn) {
            addBtn.onclick = () => {
                const qtyInput = document.getElementById('qnt');
                const quantity = qtyInput ? (parseInt(qtyInput.value, 10) || 1) : 1;
                addToCart(product.id, quantity);
            };
        }
    } catch (e) {
        console.error(e);
        const main = document.querySelector('main.product-page');
        if (main) {
            main.innerHTML = '<p class="error" style="padding:2rem;text-align:center">Product not found</p>';
        }
    }
})();