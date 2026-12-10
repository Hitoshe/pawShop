/**
 * Глобальное состояние корзины, получаемое с сервера.
 */
let cart = [];

/**
 * Возвращает заголовки авторизации.
 * Если токен отсутствует, возвращает пустой объект —
 * защищённые эндпоинты вернут 401, и UI обработает это.
 */
function authHeaders() {
    const token = localStorage.getItem('accessToken');
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

/**
 * Загружает корзину с сервера и обновляет бейдж.
 */
async function loadCart() {
    try {
        const response = await fetch('/api/cart', { headers: authHeaders() });
        if (response.status === 401 || response.status === 403) {
            cart = [];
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

/**
 * Добавляет товар в корзину через API.
 * @param {number} productId - ID товара
 * @param {number} quantity - количество
 */
async function addToCart(productId, quantity = 1) {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        alert(document.documentElement.lang === 'ru'
            ? 'Пожалуйста, войдите, чтобы добавить товар в корзину.'
            : 'Please log in to add items to your cart.');
        window.location.href = '/login';
        return;
    }

    try {
        const response = await fetch('/api/cart/items', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId, quantity })
        });

        if (response.status === 401 || response.status === 403) {
            alert(document.documentElement.lang === 'ru'
                ? 'Сессия истекла. Войдите снова.'
                : 'Session expired. Please log in again.');
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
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

/**
 * Обновляет цифру на иконке корзины.
 */
function updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const total = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
        badge.innerText = total;
        badge.style.display = total > 0 ? 'flex' : 'none';
    }
}

/**
 * При загрузке страницы подгружаем актуальную корзину.
 */
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});