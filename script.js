// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// Load saved theme, default to light
const savedTheme = localStorage.getItem('theme') || 'light';
htmlElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle?.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});
function updateThemeIcon(theme) {
    if (themeToggle) {
        themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
    }
}

// Cart Management (localStorage for demo)
function getCart() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
}
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartBadge = document.getElementById('cart-count');
    if (cartBadge) cartBadge.textContent = count;
}
function addToCart(product) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart(cart);
    alert('✅ Product added to cart!');
}
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    loadCart();
}
function updateQuantity(productId, newQuantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    if (item && newQuantity > 0) {
        item.quantity = newQuantity;
        saveCart(cart);
        loadCart();
    }
}

// Load Products (from static JSON)
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        const products = await response.json();
        const grid = document.getElementById('product-grid');
        if (!grid) return;
        grid.innerHTML = products.map(product => `
            <a href="product.html?id=${product.id}" class="product-card">
                <div class="product-image">${product.emoji}</div>
                <h4>${product.name}</h4>
                <p>${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn btn-primary" onclick="event.preventDefault(); addToCart(${JSON.stringify(product).replace(/\"/g, '&quot;')})">
                    Add to Cart
                </button>
            </a>
        `).join('');
        updateCartCount();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Load Product Detail
async function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    try {
        const response = await fetch('products.json');
        const products = await response.json();
        const product = products.find(p => p.id === productId);
        if (!product) {
            document.getElementById('product-detail').innerHTML = '<p>Product not found</p>';
            return;
        }
        document.getElementById('product-detail').innerHTML = `
            <div class="product-detail-image">${product.emoji}</div>
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <p>${product.description}</p>
                <p>${product.longDescription || 'Premium quality product with excellent features and durability. Perfect for everyday use.'}</p>
                <button class="btn btn-primary" onclick="addToCart(${JSON.stringify(product).replace(/\"/g, '&quot;')})">
                    Add to Cart
                </button>
                <a href="index.html" class="btn btn-secondary" style="display: inline-block; margin-left: 1rem; text-decoration: none;">
                    Continue Shopping
                </a>
            </div>
        `;
        updateCartCount();
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

// Load Cart Page
function loadCart() {
    const cart = getCart();
    const cartContainer = document.getElementById('cart-items');
    const totalElement = document.getElementById('cart-total');
    if (!cartContainer) return;
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty</h3>
                <p>Start shopping to add items to your cart!</p>
                <a href="index.html" class="btn btn-primary" style="display: inline-block; margin-top: 1rem; text-decoration: none;">
                    Go Shopping
                </a>
            </div>
        `;
        if (totalElement) totalElement.textContent = '0.00';
        return;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-image">${item.emoji}</div>
                <div>
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} each</p>
                </div>
            </div>
            <div class="cart-item-actions">
                <button class="btn btn-secondary" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <span style="padding: 0 1rem; font-weight: bold;">${item.quantity}</span>
                <button class="btn btn-secondary" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                <button class="btn btn-secondary" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        </div>
    `).join('');
    if (totalElement) totalElement.textContent = total.toFixed(2);
    updateCartCount();
}

// Checkout (calls Cloudflare Pages Function)
document.getElementById('checkout-btn')?.addEventListener('click', async () => {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    try {
        const response = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cart })
        });
        const result = await response.json();
        if (result.success) {
            alert(`✅ Order placed successfully! Order ID: ${result.orderId}`);
            localStorage.removeItem('cart');
            window.location.href = 'index.html';
        } else {
            alert('❌ Checkout failed. Please try again.');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('❌ Checkout failed. Please try again.');
    }
});

// Initialize cart count on all pages
updateCartCount();
