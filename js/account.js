
// ==================================
// PAPERLY - CUSTOMER ACCOUNT
// ==================================

function getUsers() {
    return JSON.parse(
        localStorage.getItem("paperly_users")
    ) || [];
}

function getCurrentUser() {
    const phone = localStorage.getItem("paperly_current_user");

    if (!phone) return null;

    return getUsers().find(user => user.phone === phone) || null;
}

// ПОКАЗ ЛИЧНОГО КАБИНЕТА

function renderAccount() {
    const container = document.getElementById("account-content");
    const user = getCurrentUser();

    if (!user) {
        container.innerHTML = `
            <div class="account-box">
                <h2>Добро пожаловать!</h2>
                <p>Войди в свой аккаунт или создай новый.</p>

                <button class="primary-btn"
                    onclick="showLogin()">
                    Войти
                </button>

                <button class="account-link"
                    onclick="showRegister()">
                    Создать аккаунт
                </button>
            </div>
        `;
        return;
    }

    const orders = user.orders || [];

    container.innerHTML = `
        <div class="account-box">
            <h2>Мой кабинет</h2>

            <p><strong>Имя:</strong> ${user.name}</p>
            <p><strong>Телефон:</strong> ${user.phone}</p>

            <button class="account-link"
                onclick="logout()">
                Выйти из аккаунта
            </button>
        </div>

        <h2>История моих заказов</h2>

        ${
            orders.length
            ? orders.slice().reverse().map(order => `
                <div class="order-card">
                    <h3>Заказ №${order.id}</h3>
                    <p>Дата: ${order.date}</p>
                    <p>Телефон: ${order.phone}</p>
                    <p>Адрес: ${order.address}</p>
                    <p>Статус: ${order.status}</p>
                    <p><strong>Сумма: ${order.total} сомони</strong></p>
                    <p>Товаров: ${
                        order.items.reduce(
                            (sum, item) => sum + item.quantity, 0
                        )
                    }</p>
                </div>
            `).join("")
            : `<div class="empty-message">У тебя пока нет заказов.</div>`
        }
    `;
}

// ФОРМА ВХОДА

function showLogin() {
    document.getElementById("account-content").innerHTML = `
        <div class="account-box">
            <h2>Вход в аккаунт</h2>

            <input class="account-input"
                id="login-phone"
                placeholder="Номер телефона">

            <input class="account-input"
                id="login-password"
                type="password"
                placeholder="Пароль">

            <button class="primary-btn" onclick="login()">
                Войти
            </button>

            <button class="account-link"
                onclick="showRegister()">
                Нет аккаунта? Регистрация
            </button>
        </div>
    `;
}

// ФОРМА РЕГИСТРАЦИИ

function showRegister() {
    document.getElementById("account-content").innerHTML = `
        <div class="account-box">
            <h2>Создать аккаунт</h2>

            <input class="account-input"
                id="reg-name"
                placeholder="Ваше имя">

            <input class="account-input"
                id="reg-phone"
                placeholder="Номер телефона">

            <input class="account-input"
                id="reg-password"
                type="password"
                placeholder="Придумайте пароль">

            <button class="primary-btn" onclick="register()">
                Зарегистрироваться
            </button>

            <button class="account-link"
                onclick="showLogin()">
                Уже есть аккаунт? Войти
            </button>
        </div>
    `;
}

// РЕГИСТРАЦИЯ

function register() {
    const name = document.getElementById("reg-name").value.trim();
    const phone = document.getElementById("reg-phone").value.trim();
    const password = document.getElementById("reg-password").value;

    if (!name || !phone || !password) {
        alert("Заполните все поля!");
        return;
    }

    if (password.length < 6) {
        alert("Пароль должен содержать минимум 6 символов!");
        return;
    }

    const users = getUsers();

    if (users.some(user => user.phone === phone)) {
        alert("Этот номер уже зарегистрирован!");
        return;
    }

    users.push({
        name: name,
        phone: phone,
        password: password,
        orders: []
    });

    localStorage.setItem("paperly_users", JSON.stringify(users));
    localStorage.setItem("paperly_current_user", phone);

    alert("Регистрация прошла успешно!");

    renderAccount();
}

// ВХОД

function login() {
    const phone = document.getElementById("login-phone").value.trim();
    const password = document.getElementById("login-password").value;

    const user = getUsers().find(
        user => user.phone === phone && user.password === password
    );

    if (!user) {
        alert("Неверный номер телефона или пароль!");
        return;
    }

    localStorage.setItem("paperly_current_user", phone);

    alert("Добро пожаловать, " + user.name + "!");

    renderAccount();
}

// ВЫХОД

function logout() {
    localStorage.removeItem("paperly_current_user");

    alert("Вы вышли из аккаунта.");

    renderAccount();
}
