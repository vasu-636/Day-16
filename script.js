// Cart management
class ShoppingCart {
    constructor() {
        this.items = this.loadFromStorage();
    }

    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                ...product,
                quantity: quantity
            });
        }
        
        this.saveToStorage();
        return existingItem ? 'updated' : 'added';
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToStorage();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.saveToStorage();
            }
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    }
}


const cart = new ShoppingCart();

const productsGrid = document.getElementById('productsGrid');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const toast = document.getElementById('toast');
const checkoutBtn = document.getElementById('checkoutBtn');
const continueShoppingBtn = document.getElementById('continueShoppingBtn');


document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    setupEventListeners();
});


function setupEventListeners() {
    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCart();
    });

    checkoutBtn.addEventListener('click', checkout);
    continueShoppingBtn.addEventListener('click', closeCart);
}


function renderProducts() {
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const isOutOfStock = product.stock === 0;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.imageSrc}" alt="${product.name}">
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">₹${product.price.toFixed(2)}</div>
            <div class="product-stock ${isOutOfStock ? 'out-of-stock' : 'available'}">
                ${isOutOfStock ? 'Out of Stock' : 'In Stock'}
            </div>
            <button class="add-to-cart-btn" ${isOutOfStock ? 'disabled' : ''} data-product-id="${product.id}">
                ${isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
        </div>
    `;

    const addBtn = card.querySelector('.add-to-cart-btn');
    if (!isOutOfStock) {
        addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            addToCart(product);
        });
    }

    return card;
}


function addToCart(product) {
    if (product.stock === 0) {
        showToast('Product is out of stock', 'error');
        return;
    }

    const result = cart.addItem(product, 1);
    updateCartUI();
    
    showToast(`${product.name} added to cart!`, 'success');
}


function openCart() {
    cartModal.classList.add('active');
    renderCartItems();
}

function closeCart() {
    cartModal.classList.remove('active');
}

function renderCartItems() {
    cartItems.innerHTML = '';

    if (cart.items.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p class="empty-cart-message">Your cart is empty</p>
                <p style="font-size: 0.9rem; color: var(--text-secondary);">Start shopping to add items</p>
            </div>
        `;
        updateCartSummary();
        return;
    }

    cart.items.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.imageSrc}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" data-product-id="${item.id}" data-action="decrease">−</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" data-product-id="${item.id}" data-action="increase">+</button>
                </div>
                <div class="cart-item-remove">
                    <button class="remove-btn" data-product-id="${item.id}">Remove</button>
                </div>
            </div>
        `;

        
        cartItem.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                const action = btn.dataset.action;
                const currentItem = cart.items.find(item => item.id === productId);

                if (action === 'increase') {
                    cart.updateQuantity(productId, currentItem.quantity + 1);
                } else {
                    cart.updateQuantity(productId, currentItem.quantity - 1);
                }

                renderCartItems();
                updateCartUI();
            });
        });

       
        cartItem.querySelector('.remove-btn').addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.productId);
            cart.removeItem(productId);
            renderCartItems();
            updateCartUI();
            showToast('Item removed from cart', 'success');
        });

        cartItems.appendChild(cartItem);
    });

    updateCartSummary();
}

function updateCartSummary() {
    const subtotal = cart.getTotal();
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
}

function updateCartUI() {
    cartCount.textContent = cart.getItemCount();
}

function checkout() {
    if (cart.items.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }

    const total = cart.getTotal();
    alert(`Thank you for your purchase!\n\nTotal: ₹${(total * 1.1).toFixed(2)}\n\nYour order has been confirmed.`);
    
    cart.clearCart();
    updateCartUI();
    renderCartItems();
    closeCart();
    showToast('Order placed successfully!', 'success');
}


function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}


document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCart();
    }
});
