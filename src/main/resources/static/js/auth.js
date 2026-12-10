async function login(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const err = await response.json();
            alert(err.message || 'Ошибка входа');
            return;
        }

        const data = await response.json();
        localStorage.setItem('accessToken', data.accessToken);
        if (window.mergeGuestCart) {
            await window.mergeGuestCart();
        }
        window.location.href = '/';
    } catch (e) {
        console.error(e);
        alert('Ошибка сети');
    }
}

async function register(event) {
    event.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const response = await fetch('/api/auth/registration', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        if (!response.ok) {
            const err = await response.json();
            alert(err.message || 'Ошибка регистрации');
            return;
        }

        alert('Регистрация успешна. Теперь войдите.');
        window.location.href = '/login';
    } catch (e) {
        console.error(e);
        alert('Ошибка сети');
    }
}