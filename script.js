// Product Data
const products = [
    // Electronics
    { id: 1, name: "Smartphone X", price: 699, category: "electronics", image: "📱", description: "Latest 5G smartphone with 128GB storage" },
    { id: 2, name: "Laptop Pro", price: 1299, category: "electronics", image: "💻", description: "16GB RAM, 512GB SSD, Intel i7" },
    { id: 3, name: "Wireless Earbuds", price: 89, category: "electronics", image: "🎧", description: "Noise cancelling, 24hr battery" },
    { id: 4, name: "Smart Watch", price: 249, category: "electronics", image: "⌚", description: "Fitness tracker, heart rate monitor" },
    
    // Clothing
    { id: 5, name: "Men's T-Shirt", price: 25, category: "clothing", image: "👕", description: "100% cotton, available in multiple colors" },
    { id: 6, name: "Women's Jeans", price: 59, category: "clothing", image: "👖", description: "Stretch fit, slim cut" },
    { id: 7, name: "Winter Jacket", price: 120, category: "clothing", image: "🧥", description: "Water resistant, warm lining" },
    { id: 8, name: "Running Shoes", price: 85, category: "clothing", image: "👟", description: "Lightweight, cushioned sole" },
    
    // Accessories
    { id: 9, name: "Leather Wallet", price: 35, category: "accessories", image: "👛", description: "Genuine leather, 6 card slots" },
    { id: 10, name: "Sunglasses", price: 45, category: "accessories", image: "🕶️", description: "UV protection, polarized" },
    { id: 11, name: "Backpack", price: 55, category: "accessories", image: "🎒", description: "Water resistant, laptop compartment" },
    { id: 12, name: "Wrist Watch", price: 150, category: "accessories", image: "⌚", description: "Stainless steel, analog display" }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentCategory = 'all';
let currentPriceFilter = 'all';

// DOM Elements
const productGrid = document.getElementById('product-grid');
const categoryTitle = document.getElementById('category-title');
const cartCount = document.getElementById('cart-count');
const cartSidebar = document.getElementById('cart-sidebar');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const modal = document.getElementById('product-modal');

// Helper Functions
function filterProducts() {
    let filtered = products;
    
    // Filter by category
    if (currentCategory !== 'all') {
        filtered = filtered.filter(p => p.category === currentCategory);
    }
    
    // Filter by price
    if (currentPriceFilter !== 'all') {
        const [min, max] = currentPriceFilter.split('-');
        if (max) {
            filtered = filtered.filter(p => p.price >= parseInt(min) && p.price <= parseInt(max));
        } else if (currentPriceFilter === '200+') {
            filtered = filtered.filter(p => p.price >= 200);
        }
    }
    
    return filtered;
}

function renderProducts() {
    const filteredProducts = filterProducts();
    
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<p style="text-align:center; grid-column:1/-1;">No products found in this range.</p>';
        return;
    }
    
    productGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">${product.image}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</div>
                <div class="product-price">$${product.price}</div>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to product cards and buttons
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart')) {
                const productId = parseInt(card.dataset.id);
                showProductDetails(productId);
            }
        });
    });
    
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            addToCart(productId);
        });
    });
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCart();
    showNotification(`${product.name} added to cart!`);
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center;">Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price} x ${item.quantity}</div>
            </div>
            <div>
                <button class="cart-item-remove" data-id="${item.id}">Remove</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
    
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(btn.dataset.id);
            removeFromCart(productId);
        });
    });
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showNotification('Item removed from cart');
}

function showProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    const modalHtml = `
        <div id="product-modal" class="modal" style="display: flex;">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <div style="font-size: 5rem; text-align: center;">${product.image}</div>
                <h2>${product.name}</h2>
                <p class="product-category">Category: ${product.category}</p>
                <p>${product.description}</p>
                <p class="product-price" style="font-size: 1.5rem;">$${product.price}</p>
                <button class="add-to-cart" data-id="${product.id}" style="width: 100%; padding: 0.8rem;">Add to Cart</button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = document.getElementById('product-modal');
    
    modal.querySelector('.close-modal').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('.add-to-cart').addEventListener('click', (e) => {
        addToCart(productId);
        modal.remove();
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 1002;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

// Event Listeners
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        currentCategory = link.dataset.category;
        categoryTitle.textContent = currentCategory === 'all' ? 'All Products' : 
            currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1);
        renderProducts();
    });
});

document.querySelectorAll('input[name="price-filter"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentPriceFilter = e.target.value;
        renderProducts();
    });
});

document.getElementById('reset-filters').addEventListener('click', () => {
    document.querySelector('input[value="all"]').checked = true;
    currentPriceFilter = 'all';
    renderProducts();
});

document.querySelector('.cart-icon').addEventListener('click', () => {
    cartSidebar.classList.add('open');
});

document.getElementById('close-cart').addEventListener('click', () => {
    cartSidebar.classList.remove('open');
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty!');
    } else {
        alert('Thank you for your purchase! 🎉');
        cart = [];
        updateCart();
        cartSidebar.classList.remove('open');
    }
});

// Initial Render
renderProducts();
updateCartCount();
renderCart();