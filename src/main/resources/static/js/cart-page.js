const itemsContainer = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax-val');
const totalEl = document.getElementById('final-total');
const discountRow = document.getElementById('discount-row');
const discountValEl = document.getElementById('discount-val');
const readyCountEl = document.getElementById('ready-count');
const summaryCountEl = document.getElementById('summary-count');
const shippingBanner = document.getElementById('shipping-banner');

const TAX_RATE = 0.08;

let currentCart = null;
let promoCode = null;
let appliedDiscount = 0;

function authHeaders() {
    const token = localStorage.getItem('accessToken');
    return token
        ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        : { 'Content-Type': 'application/json' };
}

function money(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(2) : '0.00';
}

async function loadCartPage() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        currentCart = window.guestCartView ? window.guestCartView() : { items: [], subtotal: 0 };
        renderCart();
        updateSummary();
        updateBadgeFromCart();
        return;
    }
    if (window.mergeGuestCart) await window.mergeGuestCart();

    try {
        const response = await fetch('/api/cart', { headers: authHeaders() });
        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('accessToken');
            currentCart = window.guestCartView();
            renderCart();
            updateSummary();
            updateBadgeFromCart();
            return;
        }
        if (!response.ok) throw new Error('Ошибка загрузки корзины');
        currentCart = await response.json();
        await refreshPromo();
        renderCart();
        updateSummary();
        updateBadgeFromCart();
    } catch (e) {
        console.error(e);
        if (itemsContainer) {
            itemsContainer.innerHTML = `<p class="error">${e.message}</p>`;
        }
    }
}

function renderCart() {
    if (!itemsContainer) return;
    itemsContainer.innerHTML = '';

    const items = currentCart && currentCart.items ? currentCart.items : [];
    if (items.length === 0) {
        itemsContainer.innerHTML = `
            <div class="cart-empty" style="text-align: center; padding: 40px;">
                <h2>${document.documentElement.lang === 'ru' ? 'Ваша корзина пуста' : 'Your bag is empty'}</h2>
                <a href="/" class="btn-primary" style="display:inline-block; margin-top:20px; text-decoration:none; color:#fff; padding:12px 20px; border-radius:12px;">
                   ${document.documentElement.lang === 'ru' ? 'Вернуться в магазин' : 'Continue Shopping'}
                </a>
            </div>`;
        return;
    }

    items.forEach((item, index) => {
        const lineTotal = money(item.lineTotal != null ? item.lineTotal : item.price * item.quantity);
        const unit = money(item.price);
        const image = item.imageUrl ? escapeHtml(item.imageUrl) : '';
        const english = (document.documentElement.lang || '').toLowerCase().startsWith('en');
        const title = escapeHtml((english && item.titleEn) ? item.titleEn : item.title);
        const stock = Number(item.stock);
        const atStock = Number.isFinite(stock) && item.quantity >= stock;
        itemsContainer.innerHTML += `
            <div class="cart-item">
                <img src="${image}" alt="${title}">
                <div class="item-details">
                    <h4>${title}</h4>
                    <p>${document.documentElement.lang === 'ru' ? 'Товары для животных' : 'Pet Supplies'}</p>
                </div>
                <div class="item-qty-controls">
                    <button type="button" onclick="updateQty(${index}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" onclick="updateQty(${index}, 1)" ${atStock ? 'disabled' : ''}>+</button>
                </div>
                <div class="item-price-block">
                    <span class="main-price">$${lineTotal}</span>
                    <span class="unit-price">$${unit} ${document.documentElement.lang === 'ru' ? 'каждый' : 'each'}</span>
                </div>
                <button class="remove-btn" type="button" onclick="removeItem(${index})">🗑️</button>
            </div>`;
    });
}

async function updateQty(index, delta) {
    const item = currentCart.items[index];
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    if (!localStorage.getItem('accessToken')) {
        if (item.stock != null && newQty > item.stock) {
            alert(document.documentElement.lang === 'ru'
                ? `На складе только ${item.stock} шт.`
                : `Only ${item.stock} left in stock.`);
            return;
        }
        const items = window.readGuestCart();
        const stored = items.find(line => line.productId === item.productId);
        if (stored) stored.quantity = newQty;
        window.writeGuestCart(items);
        currentCart = window.guestCartView();
        renderCart();
        updateSummary();
        updateBadgeFromCart();
        return;
    }
    if (item.stock != null && newQty > item.stock) {
        alert(document.documentElement.lang === 'ru'
            ? `На складе только ${item.stock} шт.`
            : `Only ${item.stock} left in stock.`);
        return;
    }

    const response = await fetch(`/api/cart/items/${item.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ quantity: newQty })
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        alert(error.message || 'Не удалось изменить количество');
        return;
    }
    currentCart = await response.json();
    await refreshPromo();
    renderCart();
    updateSummary();
    updateBadgeFromCart();
}

async function removeItem(index) {
    const item = currentCart.items[index];
    if (!item) return;
    if (!localStorage.getItem('accessToken')) {
        const items = window.readGuestCart().filter(line => line.productId !== item.productId);
        window.writeGuestCart(items);
        currentCart = window.guestCartView();
        renderCart();
        updateSummary();
        updateBadgeFromCart();
        return;
    }

    const response = await fetch(`/api/cart/items/${item.id}`, {
        method: 'DELETE',
        headers: authHeaders()
    });
    if (response.status !== 204 && !response.ok) {
        alert('Не удалось удалить товар');
        return;
    }
    await loadCartPage();
}

function updateSummary() {
    const subtotal = currentCart ? Number(currentCart.subtotal) || 0 : 0;
    const discount = Math.min(appliedDiscount, subtotal);
    const taxable = Math.max(subtotal - discount, 0);
    const tax = taxable * TAX_RATE;
    const total = taxable + tax;

    if (subtotalEl) subtotalEl.innerText = `$${money(subtotal)}`;
    if (taxEl) taxEl.innerText = `$${money(tax)}`;
    if (totalEl) totalEl.innerText = `$${money(total)}`;

    if (discount > 0) {
        if (discountRow) discountRow.style.display = 'flex';
        if (discountValEl) discountValEl.innerText = `-$${money(discount)}`;
    } else if (discountRow) {
        discountRow.style.display = 'none';
    }

    const itemCount = currentCart && currentCart.items
        ? currentCart.items.reduce((sum, item) => sum + item.quantity, 0)
        : 0;
    const ru = document.documentElement.lang === 'ru';
    if (readyCountEl) {
        readyCountEl.innerText = ru
            ? `${itemCount} товаров готово к оформлению`
            : `${itemCount} items ready for checkout`;
    }
    if (summaryCountEl) {
        summaryCountEl.innerText = ru
            ? `${itemCount} товаров в корзине`
            : `${itemCount} items in your bag`;
    }
    if (shippingBanner) {
        shippingBanner.style.display = subtotal >= 50 ? 'flex' : 'none';
    }
}

function updateBadgeFromCart() {
    const badge = document.getElementById('cart-badge');
    if (!badge || !currentCart) return;
    const total = currentCart.items ? currentCart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
    badge.innerText = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
}

async function applyPromo() {
    if (!localStorage.getItem('accessToken')) {
        alert(document.documentElement.lang === 'ru'
            ? 'Промокод доступен после входа.'
            : 'Sign in to use a promo code.');
        window.location.href = '/login';
        return;
    }
    const input = document.getElementById('promo-input');
    if (!input) return;
    const code = input.value.trim();
    if (!code) return;

    promoCode = code;
    const applied = await refreshPromo();
    updateSummary();
    if (!applied) {
        alert(document.documentElement.lang === 'ru' ? 'Неверный промокод' : 'Invalid code');
        return;
    }
    alert(document.documentElement.lang === 'ru' ? 'Промокод применён!' : 'Promo code applied!');
}

async function refreshPromo() {
    if (!promoCode) {
        appliedDiscount = 0;
        return false;
    }
    try {
        const response = await fetch('/api/cart/apply-promo', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ code: promoCode })
        });
        if (!response.ok) {
            promoCode = null;
            appliedDiscount = 0;
            return false;
        }
        const data = await response.json();
        appliedDiscount = Number(data.discountAmount) || 0;
        return true;
    } catch (e) {
        console.error(e);
        promoCode = null;
        appliedDiscount = 0;
        return false;
    }
}

async function checkout() {
    if (!localStorage.getItem('accessToken')) {
        alert(document.documentElement.lang === 'ru'
            ? 'Чтобы купить, войдите или зарегистрируйтесь. Корзина сохранится.'
            : 'Sign in or register to buy. Your bag will be kept.');
        window.location.href = '/login';
        return;
    }
    const response = await fetch('/api/cart', { headers: authHeaders() });
    if (!response.ok) return;
    const fresh = await response.json();
    const before = (currentCart && currentCart.items ? currentCart.items : [])
        .map(item => `${item.productId}:${item.quantity}`)
        .join('|');
    const after = (fresh.items || [])
        .map(item => `${item.productId}:${item.quantity}`)
        .join('|');
    currentCart = fresh;
    await refreshPromo();
    renderCart();
    updateSummary();
    updateBadgeFromCart();
    if (!fresh.items || fresh.items.length === 0) return;
    if (before !== after) {
        alert(document.documentElement.lang === 'ru'
            ? 'Корзина обновлена: часть товаров больше нельзя купить в таком количестве.'
            : 'Your bag was updated because some items are no longer available in that quantity.');
        return;
    }
    alert(document.documentElement.lang === 'ru' ? 'Спасибо за заказ!' : 'Thank you for your order!');
}

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

document.addEventListener('DOMContentLoaded', loadCartPage);
