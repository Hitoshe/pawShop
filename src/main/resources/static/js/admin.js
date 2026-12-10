const form = document.getElementById('product-form');
const list = document.getElementById('admin-list');
const message = document.getElementById('admin-message');
const formTitle = document.getElementById('form-title');
const ru = (document.documentElement.lang || '').toLowerCase().startsWith('ru');

function text(ruText, enText) {
    return ru ? ruText : enText;
}

function authHeaders() {
    const token = localStorage.getItem('accessToken');
    return token
        ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        : { 'Content-Type': 'application/json' };
}

function productName(product) {
    return ru ? product.title : (product.titleEn || product.title);
}

function resetForm() {
    form.reset();
    document.getElementById('product-id').value = '';
    formTitle.textContent = text('Новый товар', 'New product');
}

async function loadProducts() {
    const response = await fetch('/api/products?limit=48&page=1&sort_by=title&order=asc');
    if (!response.ok) {
        list.innerHTML = `<p>${text('Не удалось загрузить товары', 'Could not load products')}</p>`;
        return;
    }
    const data = await response.json();
    const items = data.items || [];
    if (items.length === 0) {
        list.innerHTML = `<p>${text('Товаров нет', 'No products')}</p>`;
        return;
    }
    list.innerHTML = items.map(product => `
        <article class="admin-card">
            <img src="${(product.images && product.images[0]) || ''}" alt="">
            <div>
                <h3>${productName(product)}</h3>
                <p>$${Number(product.price).toFixed(2)} · ★ ${Number(product.rating || 0).toFixed(1)} · ${product.stockQuantity}</p>
            </div>
            <div class="admin-card-actions">
                <button type="button" data-edit="${product.id}">${text('Изменить', 'Edit')}</button>
                <button type="button" data-delete="${product.id}">${text('Удалить', 'Delete')}</button>
            </div>
        </article>
    `).join('');

    list.querySelectorAll('[data-edit]').forEach(button => {
        button.onclick = () => startEdit(items.find(item => String(item.id) === button.dataset.edit));
    });
    list.querySelectorAll('[data-delete]').forEach(button => {
        button.onclick = () => removeProduct(button.dataset.delete);
    });
}

function startEdit(product) {
    if (!product) return;
    document.getElementById('product-id').value = product.id;
    document.getElementById('title').value = product.title || '';
    document.getElementById('description').value = product.description || '';
    document.getElementById('price').value = product.price;
    document.getElementById('rating').value = product.rating ?? '';
    document.getElementById('stock').value = product.stockQuantity;
    document.getElementById('images').value = (product.images || []).join('\n');
    formTitle.textContent = text('Изменить товар', 'Edit product');
    form.scrollIntoView({ behavior: 'smooth' });
}

function readBody() {
    const images = document.getElementById('images').value
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);
    const ratingValue = document.getElementById('rating').value;
    return {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        price: Number(document.getElementById('price').value),
        rating: ratingValue === '' ? null : Number(ratingValue),
        stockQuantity: Number(document.getElementById('stock').value),
        images
    };
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const token = localStorage.getItem('accessToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    const id = document.getElementById('product-id').value;
    const body = readBody();
    if (!id && body.images.length < 3) {
        message.textContent = text('Нужно минимум 3 ссылки на картинки', 'At least 3 image links are required');
        return;
    }
    const response = await fetch(id ? `/api/admin/products/${id}` : '/api/admin/products', {
        method: id ? 'PATCH' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body)
    });
    if (response.status === 401 || response.status === 403) {
        message.textContent = text('Нужна роль администратора', 'Administrator role is required');
        return;
    }
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        message.textContent = error.message || text('Не удалось сохранить', 'Could not save');
        return;
    }
    message.textContent = text('Сохранено', 'Saved');
    resetForm();
    loadProducts();
});

document.getElementById('cancel-edit').onclick = resetForm;

async function removeProduct(id) {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    const response = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
    });
    if (response.status === 401 || response.status === 403) {
        message.textContent = text('Нужна роль администратора', 'Administrator role is required');
        return;
    }
    if (response.status !== 204 && !response.ok) {
        message.textContent = text('Не удалось удалить', 'Could not delete');
        return;
    }
    message.textContent = text('Товар снят с продажи', 'Product removed from sale');
    loadProducts();
}

async function openForAdmin() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        window.location.replace('/login');
        return;
    }
    const response = await fetch('/me', { headers: { 'Authorization': `Bearer ${token}` } });
    const user = response.ok ? await response.json() : null;
    if (!user || String(user.role).toUpperCase() !== 'ADMIN') {
        window.location.replace('/');
        return;
    }
    document.getElementById('admin-hero').hidden = false;
    document.getElementById('admin-app').hidden = false;
    loadProducts();
}

openForAdmin();
