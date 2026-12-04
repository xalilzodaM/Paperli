
// ==================================
// PAPERLY - MAIN APPLICATION
// ==================================

let cart = JSON.parse(localStorage.getItem("paperly_cart")) || [];

let selectedCategory = "Все";

// СОХРАНЕНИЕ КОРЗИНЫ

function saveCart() {
    localStorage.setItem("paperly_cart", JSON.stringify(cart));
    updateCartCount();
}

// ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    if (pageName === "cart") renderCart();
    if (pageName === "account") renderAccount();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// СОЗДАНИЕ КАРТОЧКИ ТОВАРА

function productCard(product) {
    return `
        <div class="product-card">
            <div class="product-image">
                ${product.icon}
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>

                <div class="product-bottom">
                    <span class="price">
                        ${product.price} с.
                    </span>

                    <button class="add-btn"
                        onclick="addToCart(${product.id})">
                        + Корзина
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ПОКАЗ ТОВАРОВ

function renderProducts() {
    const featured = document.getElementById("featured-products");
    const catalog = document.getElementById("catalog-products");

    featured.innerHTML = products
        .slice(0, 4)
        .map(productCard)
        .join("");

    let filtered = products.filter(product => {
        return selectedCategory === "Все" ||
            product.category === selectedCategory;
    });

    const searchValue = document
        .getElementById("search")
        .value.toLowerCase();

    filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue)
    );

    catalog.innerHTML = filtered.length
        ? filtered.map(productCard).join("")
        : `<div class="empty-message">Товары не найдены</div>`;
}

// КАТЕГОРИИ

function renderCategories() {
    const categories = [
        "Все",
        ...new Set(products.map(product => product.category))
    ];

    document.getElementById("categories").innerHTML =
        categories.map(category => `
            <button
                class="category-btn ${
                    selectedCategory === category ? "active" : ""
                }"
                onclick="selectCategory('${category}')">
                ${category}
            </button>
        `).join("");
}

function selectCategory(category) {
    selectedCategory = category;
    renderCategories();
    renderProducts();
}

// ДОБАВЛЕНИЕ В КОРЗИНУ

function addToCart(id) {
    const item = cart.find(product => product.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();
    alert("Товар добавлен в корзину!");
}

// ИЗМЕНЕНИЕ КОЛИЧЕСТВА

function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    saveCart();
    renderCart();
}

// УДАЛЕНИЕ ТОВАРА

function removeFromCart(id) {
    cart = cart.filter(product => product.id !== id);

    saveCart();
    renderCart();
}

// СЧЁТЧИК КОРЗИНЫ

function updateCartCount() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;
}

// ОТОБРАЖЕНИЕ КОРЗИНЫ

function renderCart() {
    const container = document.getElementById("cart-items");
    const totalContainer = document.getElementById("cart-total");

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-message">
                <h2>🛒 Корзина пуста</h2>
                <p>Добавь товары из нашего каталога.</p>
                <button class="primary-btn"
                    onclick="showPage('catalog')">
                    Перейти в каталог
                </button>
            </div>
        `;

        totalContainer.innerHTML = "";
        return;
    }

    let total = 0;

    container.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        const sum = product.price * item.quantity;
        total += sum;

        return `
            <div class="cart-item">
                <div>
                    <h3>${product.icon} ${product.name}</h3>
                    <p>${product.price} с. × ${item.quantity}</p>
                </div>

                <div class="cart-controls">
                    <button onclick="changeQuantity(${item.id}, -1)">−</button>
                    <strong>${item.quantity}</strong>
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>

                    <button class="remove-btn"
                        onclick="removeFromCart(${item.id})">
                        Удалить
                    </button>
                </div>

                <strong>${sum} с.</strong>
            </div>
        `;
    }).join("");

    totalContainer.innerHTML = `
        <div class="cart-summary">
            <h3>Итого к оплате</h3>
            <p class="total-price">${total} сомони</p>

            <button class="primary-btn" onclick="checkout()">
                Оформить заказ →
            </button>
        </div>
    `;
}

// ОФОРМЛЕНИЕ ЗАКАЗА

function checkout() {
    const user = getCurrentUser();

    if (!user) {
        alert("Сначала войдите в личный кабинет!");
        showPage("account");
        return;
    }

    if (cart.length === 0) return;

    const phone = prompt("Введите номер телефона:");
    if (!phone || !phone.trim()) return;

    const address = prompt("Введите адрес доставки:");
    if (!address || !address.trim()) return;

    const total = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    const users = JSON.parse(
        localStorage.getItem("paperly_users")
    ) || [];

    const current = users.find(u => u.phone === user.phone);

    if (!current) return;

    current.orders = current.orders || [];

    current.orders.push({
        id: Date.now(),
        date: new Date().toLocaleString("ru-RU"),
        phone: phone.trim(),
        address: address.trim(),
        items: cart.map(item => ({ ...item })),
        total: total,
        status: "Новый"
    });

    localStorage.setItem("paperly_users", JSON.stringify(users));

    cart = [];
    saveCart();
    renderCart();

    alert("Заказ успешно оформлен!");

    showPage("account");
}

// ПОИСК

document.getElementById("search").addEventListener("input", renderProducts);

// ЗАПУСК ПРИ ОТКРЫТИИ САЙТА

renderCategories();
renderProducts();
updateCartCount();
