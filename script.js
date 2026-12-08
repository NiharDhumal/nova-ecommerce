
/* ==========================
   NOVA - ECOMMERCE JAVASCRIPT
========================== */

const cart = [];

const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");

let activeFilter = "All";
let searchTerm = "";

// Currency formatter
function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
}

// Notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

// ==========================
// ADD PRODUCTS TO CART
// ==========================

document.querySelectorAll(".add-btn").forEach(button => {

    button.addEventListener("click", () => {

        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        const existing = cart.find(item => item.name === name);

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                name,
                price,
                quantity: 1
            });
        }

        updateCart();
        showToast("🛍 " + name + " added to your bag!");
    });

});

// ==========================
// UPDATE SHOPPING CART
// ==========================

function updateCart() {

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-cart">Your bag is empty. Let\'s go shopping! 🛒</p>';
        return;
    }

    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div>
                <h4>${item.name}</h4>
                <p>${formatPrice(item.price)} each</p>

                <div class="quantity-controls">
                    <button data-action="decrease" data-index="${index}">−</button>
                    <span>${item.quantity}</span>
                    <button data-action="increase" data-index="${index}">+</button>
                </div>
            </div>

            <div>
                <p><strong>${formatPrice(item.price * item.quantity)}</strong></p>
                <button class="remove-btn"
                    data-action="remove"
                    data-index="${index}">Remove</button>
            </div>
        </div>
    `).join("");
}

// Cart quantity and removal controls
cartItems.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (action === "increase") {
        cart[index].quantity++;
    }

    if (action === "decrease") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (action === "remove") {
        cart.splice(index, 1);
        showToast("Product removed from bag");
    }

    updateCart();
});

// ==========================
// OPEN AND CLOSE CART
// ==========================

function openCart() {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
    document.body.style.overflow = "";
}

document.getElementById("cartToggle")
    .addEventListener("click", openCart);

document.getElementById("closeCart")
    .addEventListener("click", closeCart);

cartBackdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
    }
});

// Demo checkout
document.getElementById("checkoutButton")
    .addEventListener("click", () => {

        if (cart.length === 0) {
            closeCart();
            showToast("Your shopping bag is empty!");
            return;
        }

        closeCart();
        showToast("Checkout will be available in the next stage!");
    });

// ==========================
// PRODUCT FILTERING
// ==========================

const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const noResults = document.getElementById("noResults");

function filterProducts() {

    let visibleCount = 0;

    productCards.forEach(card => {

        const category = card.dataset.category;
        const name = card.dataset.name.toLowerCase();

        const matchesCategory =
            activeFilter === "All" || category === activeFilter;

        const matchesSearch =
            name.includes(searchTerm) ||
            category.toLowerCase().includes(searchTerm);

        const visible = matchesCategory && matchesSearch;

        card.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    noResults.hidden = visibleCount !== 0;
}

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        activeFilter = button.dataset.filter;

        filterProducts();
    });
});

// Category cards
document.querySelectorAll(".category-card").forEach(card => {

    card.addEventListener("click", () => {

        activeFilter = card.dataset.category;
        searchTerm = "";

        document.getElementById("searchInput").value = "";

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === activeFilter
            );
        });

        filterProducts();
    });
});

// Reset filters
document.getElementById("resetFilters")
    .addEventListener("click", event => {

        event.preventDefault();

        activeFilter = "All";
        searchTerm = "";

        document.getElementById("searchInput").value = "";

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "All"
            );
        });

        filterProducts();
    });

// ==========================
// PRODUCT SEARCH
// ==========================

const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");

document.getElementById("searchToggle")
    .addEventListener("click", () => {

        searchPanel.classList.toggle("open");

        if (searchPanel.classList.contains("open")) {
            searchInput.focus();
        }
    });

function performSearch() {

    searchTerm = searchInput.value.trim().toLowerCase();
    activeFilter = "All";

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "All"
        );
    });

    filterProducts();

    document.getElementById("products")
        .scrollIntoView({ behavior: "smooth" });
}

document.getElementById("searchButton")
    .addEventListener("click", performSearch);

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        performSearch();
    }
});

// ==========================
// WISHLIST
// ==========================

document.querySelectorAll(".wishlist").forEach(button => {

    button.addEventListener("click", () => {

        button.classList.toggle("active");

        if (button.classList.contains("active")) {
            button.textContent = "♥";
            showToast("❤️ Added to your wishlist!");
        } else {
            button.textContent = "♡";
            showToast("Removed from wishlist");
        }
    });

});

// ==========================
// MOBILE NAVIGATION
// ==========================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("open");

    menuToggle.textContent =
        navLinks.classList.contains("open") ? "✕" : "☰";
});

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.textContent = "☰";
    });

});

// ==========================
// NEWSLETTER
// ==========================

document.getElementById("newsletterForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const email = document.getElementById("emailInput").value.trim();
        const message = document.getElementById("newsletterMessage");

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            message.textContent = "Please enter a valid email address.";
            return;
        }

        message.textContent =
            "🎉 Thanks for joining the NOVA community!";

        document.getElementById("newsletterForm").reset();
    });

// Initial cart rendering
updateCart();
