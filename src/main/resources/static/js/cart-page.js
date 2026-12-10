/**
 * Элементы интерфейса.
 */
const itemsContainer = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax-val');
const totalEl = document.getElementById('final-total');
const discountRow = document.getElementById('discount-row');
const discountValEl = document.getElementById('discount-val');
const readyCountEl = document.getElementById('ready-count');
const summaryCountEl = document.getElementById('summary-count');
const shippingBanner = document.getElementById('shipping-banner');

let currentCart = null;

/**
 * Заголовки авторизации.
 */
function authHeaders() {
    const token = localStorage.getItem('accessToken');
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

/**
 * Загружает корзину с сервера и рендерит страницу.
 */
async function loadCartPage() {
    try {
        const response = await fetch('/api/cart', { headers: authHeaders() });
        if (response.status === 401 || response.status === 403) {
            window.location.href = '/login';
            return;
        }
        if (!response.ok) throw new Error('Ошибка загрузки корзины');
        currentCart = await response.json();
        renderCart();
        updateSummary();
    } catch (e) {
        console.error(e);
        if (itemsContainer) {
            itemsContainer.innerHTML = `<p class="error">${e.message}</p>`;
        }
    }
}

/**
 * Отрисовка списка товаров.
 */
function renderCart() {
    if (!itemsContainer) return;
    itemsContainer.innerHTML = '';

    if (!currentCart || !currentCart.items || currentCart.items.length === 0) {
        itemsContainer.innerHTML = `
            <div class="empty-cart">
                <h2>${document.documentElement.lang === 'ru' ? 'Ваша корзина пуста' : 'Your bag is empty'}</h2>
                <a href="/" class="btn">${document.documentElement.lang === 'ru' ? 'Вернуться в магазин' : 'Continue Shopping'}</a>
            </div>
        `;
        return;
    }

    currentCart.items.forEach((item, index) => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        itemsContainer.innerHTML += `
            <div class="cart-item" data-index="${index}">
                <img src="${item.imageUrl || ''}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <p class="cart-item-category">${document.documentElement.lang === 'ru' ? 'Товары для животных' : 'Pet Supplies'}</p>
                    <div class="qty-control">
                        <button onclick="updateQty(${index}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQty(${index}, 1)">+</button>
                    </div>
                </div>
                <div class="cart-item-price">
                    <span>$${itemTotal}</span>
                    <small>$${item.price.toFixed(2)} ${document.documentElement.lang === 'ru' ? 'каждый' : 'each'}</small>
                </div>
                <button class="remove-btn" onclick="removeItem(${index})">✕</button>
            </div>
        `;
    });
}

/**
 * Изменение количества через API.
 */
async function updateQty(index, delta) {
    const item = currentCart.items[index];
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty < 1) return;

    const response = await fetch(`/api/cart/items/${item.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ quantity: newQty })
    });
    if (response.ok) {
        currentCart = await response.json();
        renderCart();
        updateSummary();
        updateBadgeFromCart();
    }
}

/**
 * Удаление товара через API.
 */
async function removeItem(index) {
    const item = currentCart.items[index];
    if (!item) return;

    const response = await fetch(`/api/cart/items/${item.id}`, {
        method: 'DELETE',
        headers: authHeaders()
    });
    if (response.ok) {
        currentCart = await response.json();
        renderCart();
        updateSummary();
        updateBadgeFromCart();
    }
}

/**
 * Обновление итогов из ответа сервера.
 */
function updateSummary() {
    if (!currentCart) return;

    const subtotal = currentCart.subtotal || 0;
    const discount = currentCart.discount || 0;
    const tax = currentCart.tax || 0;
    const total = currentCart.total || 0;

    if (subtotalEl) subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.innerText = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;

    if (discount > 0) {
        if (discountRow) discountRow.style.display = 'flex';
        if (discountValEl) discountValEl.innerText = `-$${discount.toFixed(2)}`;
    } else {
        if (discountRow) discountRow.style.display = 'none';
    }

    const itemCount = currentCart.items ? currentCart.items.reduce((s, i) => s + i.quantity, 0) : 0;
    if (readyCountEl) readyCountEl.innerText = `${itemCount} ${document.documentElement.lang === 'ru' ? 'товаров готово к оформлению' : 'items ready for checkout'}`;
    if (summaryCountEl) summaryCountEl.innerText = `${itemCount} ${document.documentElement.lang === 'ru' ? 'товаров в корзине' : 'items in your bag'}`;
    if (shippingBanner) {
        shippingBanner.style.display = subtotal >= 50 ? 'flex' : 'none';
    }
}

/**
 * Обновление глобального бейджа корзины.
 */
function updateBadgeFromCart() {
    const badge = document.getElementById('cart-badge');
    if (!badge || !currentCart) return;
    const total = currentCart.items ? currentCart.items.reduce((s, i) => s + i.quantity, 0) : 0;
    badge.innerText = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
}

/**
 * Применение промокода через API.
 */
async function applyPromo() {
    const input = document.getElementById('promo-input');
    if (!input) return;
    const code = input.value.trim();
    if (!code) return;

    try {
        const response = await fetch('/api/cart/apply-promo', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ code })
        });

        if (!response.ok) {
            const error = await response.json();
            alert(error.message || 'Неверный промокод');
            return;
        }

        const data = await response.json();
        currentCart.discount = data.discountAmount;
        currentCart.total = data.newTotal;
        updateSummary();
        if (discountRow) discountRow.style.display = 'flex';
        if (discountValEl) discountValEl.innerText = `-$${data.discountAmount.toFixed(2)}`;
        alert(document.documentElement.lang === 'ru' ? 'Промокод применён!' : 'Promo code applied!');
    } catch (e) {
        console.error(e);
        alert(e.message);
    }
}

/**
 * Инициализация страницы.
 */
document.addEventListener('DOMContentLoaded', loadCartPage);