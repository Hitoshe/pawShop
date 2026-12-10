const GUEST_CART_KEY = 'paws_guest_cart';

let cart = [];
let guestMerge = null;

function authHeaders() {
    const token = localStorage.getItem('accessToken');
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

function readGuestCart() {
    try {
        const parsed = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function writeGuestCart(items) {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    cart = items;
    updateBadge();
}

function guestCartView() {
    const items = readGuestCart().map(item => ({
        id: item.productId,
        productId: item.productId,
        title: item.title,
        titleEn: item.titleEn,
        price: item.price,
        quantity: item.quantity,
        lineTotal: Number(item.price) * item.quantity,
        imageUrl: item.imageUrl,
        stock: item.stock
    }));
    const subtotal = items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
    return { id: null, items, subtotal };
}

async function mergeGuestCart() {
    if (guestMerge) return guestMerge;
    guestMerge = sendGuestCart().finally(() => {
        guestMerge = null;
    });
    return guestMerge;
}

async function sendGuestCart() {
    const token = localStorage.getItem('accessToken');
    const items = readGuestCart();
    if (!token || items.length === 0) return;
    const left = [];
    for (const item of items) {
        const response = await fetch('/api/cart/items', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: item.productId, quantity: item.quantity })
        });
        if (!response.ok) left.push(item);
    }
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(left));
}

window.mergeGuestCart = mergeGuestCart;
window.guestCartView = guestCartView;
window.readGuestCart = readGuestCart;
window.writeGuestCart = writeGuestCart;

async function loadCart() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        cart = readGuestCart();
        updateBadge();
        return;
    }
    try {
        await mergeGuestCart();
        const response = await fetch('/api/cart', { headers: authHeaders() });
        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('accessToken');
            cart = readGuestCart();
            updateBadge();
            return;
        }
        if (!response.ok) throw new Error('Ошибка загрузки корзины');
        const data = await response.json();
        cart = data.items || [];
        updateBadge();
    } catch (e) {
        console.error('Не удалось загрузить корзину', e);
    }
}

async function addToCart(productId, quantity = 1, stock = null) {
    const token = localStorage.getItem('accessToken');
    const existing = cart.find(item => item.productId === productId);
    const already = existing ? existing.quantity : 0;
    const knownStock = stock == null ? (existing ? existing.stock : null) : stock;
    if (knownStock != null && already + quantity > knownStock) {
        alert(document.documentElement.lang === 'ru'
            ? `На складе только ${knownStock} шт.`
            : `Only ${knownStock} left in stock.`);
        return;
    }

    if (!token) {
        await addGuestItem(productId, quantity);
        return;
    }

    try {
        const response = await fetch('/api/cart/items', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId, quantity })
        });

        if (response.status === 401) {
            localStorage.removeItem('accessToken');
            await addGuestItem(productId, quantity);
            return;
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Ошибка добавления товара');
        }

        const data = await response.json();
        cart = data.items || [];
        updateBadge();
        alert(document.documentElement.lang === 'ru' ? 'Добавлено!' : 'Added to cart!');
    } catch (e) {
        console.error(e);
        alert(e.message);
    }
}

async function addGuestItem(productId, quantity) {
    const response = await fetch(`/api/products/${productId}`);
    if (!response.ok) {
        alert(document.documentElement.lang === 'ru' ? 'Товар не найден' : 'Product not found');
        return;
    }
    const product = await response.json();
    const stock = Number(product.stockQuantity) || 0;
    const items = readGuestCart();
    const existing = items.find(item => item.productId === productId);
    const already = existing ? existing.quantity : 0;
    if (already + quantity > stock) {
        alert(document.documentElement.lang === 'ru'
            ? `На складе только ${stock} шт.`
            : `Only ${stock} left in stock.`);
        return;
    }
    if (existing) {
        existing.quantity += quantity;
    } else {
        items.push({
            productId,
            title: product.title,
            titleEn: product.titleEn,
            price: Number(product.price),
            quantity,
            imageUrl: (product.images && product.images[0]) || '',
            stock
        });
    }
    writeGuestCart(items);
    alert(document.documentElement.lang === 'ru' ? 'Добавлено!' : 'Added to cart!');
}

function updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
        badge.innerText = total;
        badge.style.display = total > 0 ? 'flex' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});
