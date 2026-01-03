// Cart Management
class CartManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        this.init();
    }

    init() {
        this.updateCartCount();
        this.updateWishlistCount();
    }

    addToCart(productId, quantity = 1) {
        const product = products.find(p => p.id === productId);
        if (!product) {
            this.showNotification('Product not found!', 'error');
            return false;
        }

        if (product.stock < quantity) {
            this.showNotification('Not enough stock available!', 'error');
            return false;
        }

        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity + quantity > product.stock) {
                this.showNotification('Cannot add more than available stock!', 'error');
                return false;
            }
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                originalPrice: product.originalPrice || product.price,
                image: product.image,
                quantity: quantity,
                stock: product.stock
            });
        }

        this.saveCart();
        this.updateCartCount();
        this.showNotification(`${product.name} added to cart!`, 'success');
        
        // Update cart UI if cart sidebar is open
        if (document.getElementById('cart-sidebar')?.classList.contains('active')) {
            this.renderCartItems();
        }
        
        return true;
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Item removed from cart!', 'info');
        
        if (document.getElementById('cart-sidebar')?.classList.contains('active')) {
            this.renderCartItems();
        }
        
        // Update cart page if open
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartPage();
        }
    }

    updateQuantity(productId, newQuantity) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return;

        const product = products.find(p => p.id === productId);
        if (!product) return;

        if (newQuantity < 1) {
            this.removeFromCart(productId);
            return;
        }

        if (newQuantity > product.stock) {
            this.showNotification('Cannot exceed available stock!', 'error');
            return;
        }

        item.quantity = newQuantity;
        this.saveCart();
        
        if (document.getElementById('cart-sidebar')?.classList.contains('active')) {
            this.renderCartItems();
        }
        
        if (window.location.pathname.includes('cart.html')) {
            this.updateCartTotals();
        }
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Cart cleared!', 'info');
        
        if (document.getElementById('cart-sidebar')?.classList.contains('active')) {
            this.renderCartItems();
        }
        
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartPage();
        }
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getCartCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    updateCartCount() {
        const cartCountElements = document.querySelectorAll('#cart-count');
        const count = this.getCartCount();
        cartCountElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    // Wishlist Management
    toggleWishlist(productId) {
        const index = this.wishlist.indexOf(productId);
        if (index > -1) {
            this.wishlist.splice(index, 1);
            this.showNotification('Removed from wishlist!', 'info');
        } else {
            this.wishlist.push(productId);
            this.showNotification('Added to wishlist!', 'success');
        }
        
        this.saveWishlist();
        this.updateWishlistCount();
        return index === -1; // Returns true if added, false if removed
    }

    saveWishlist() {
        localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    }

    updateWishlistCount() {
        const wishlistCountElements = document.querySelectorAll('#wishlist-count');
        const count = this.wishlist.length;
        wishlistCountElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    // UI Components
    renderProductCard(product) {
        const isOnSale = product.isOnSale && product.originalPrice > product.price;
        const discount = isOnSale ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
        const isInWishlist = this.wishlist.includes(product.id);

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    ${isOnSale ? `<span class="sale-badge">-${discount}%</span>` : ''}
                    ${product.stock < 5 ? `<span class="stock-badge">Low Stock</span>` : ''}
                    <button class="wishlist-btn ${isInWishlist ? 'active' : ''}" onclick="cartManager.toggleWishlist(${product.id})">
                        <i class="${isInWishlist ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-category">${product.category}</p>
                    <div class="product-rating">
                        <div class="stars">
                            ${this.renderStars(product.rating)}
                        </div>
                        <span>(${product.reviews})</span>
                    </div>
                    <div class="product-price">
                        <span class="current">$${product.price.toFixed(2)}</span>
                        ${isOnSale ? `<span class="original">$${product.originalPrice.toFixed(2)}</span>` : ''}
                    </div>
                    <p class="product-stock ${product.stock === 0 ? 'out-of-stock' : ''}">
                        ${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </p>
                    <div class="product-actions">
                        <button class="btn btn-secondary btn-view" onclick="viewProduct(${product.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn btn-primary btn-add-cart" onclick="cartManager.addToCart(${product.id}, 1)" 
                            ${product.stock === 0 ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderCartItem(item) {
        const product = products.find(p => p.id === item.id);
        const total = item.price * item.quantity;

        return `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div class="cart-item-total">
                    <span>$${total.toFixed(2)}</span>
                    <button class="remove-item" onclick="cartManager.removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    renderCartItems() {
        const cartItemsElement = document.getElementById('cart-items');
        if (!cartItemsElement) return;

        if (this.cart.length === 0) {
            cartItemsElement.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <a href="index.html" class="btn-secondary">Continue Shopping</a>
                </div>
            `;
        } else {
            cartItemsElement.innerHTML = this.cart.map(item => this.renderCartItem(item)).join('');
            
            // Update cart totals
            const subtotal = this.getCartTotal();
            document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        }
    }

    renderCategoryCard(category) {
        return `
            <div class="category-card" onclick="filterByCategory('${category.name}')">
                <div class="category-icon">
                    <i class="${category.icon}"></i>
                </div>
                <h3>${category.name}</h3>
                <p>${category.count} items</p>
            </div>
        `;
    }

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        let stars = '';
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i === fullStars + 1 && halfStar) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        
        return stars;
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const icon = document.getElementById('notification-icon');
        const text = document.getElementById('notification-text');
        
        if (!notification) return;
        
        // Set notification type
        notification.className = 'notification';
        notification.classList.add(type);
        
        // Set icon based on type
        switch(type) {
            case 'success':
                icon.className = 'fas fa-check-circle';
                notification.style.background = 'var(--success)';
                break;
            case 'error':
                icon.className = 'fas fa-exclamation-circle';
                notification.style.background = 'var(--danger)';
                break;
            case 'info':
                icon.className = 'fas fa-info-circle';
                notification.style.background = 'var(--info)';
                break;
            case 'warning':
                icon.className = 'fas fa-exclamation-triangle';
                notification.style.background = 'var(--warning)';
                break;
        }
        
        text.textContent = message;
        notification.classList.add('active');
        
        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('active');
        }, 3000);
    }

    // Product filtering and sorting
    filterProducts(category = null, sortBy = 'featured') {
        let filtered = [...products];
        
        // Filter by category
        if (category) {
            filtered = filtered.filter(product => product.category === category);
        }
        
        // Sort products
        switch(sortBy) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'featured':
            default:
                filtered.sort((a, b) => b.isFeatured - a.isFeatured);
                break;
        }
        
        return filtered;
    }

    renderProductsGrid(productsArray, elementId) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        element.innerHTML = productsArray.map(product => this.renderProductCard(product)).join('');
    }
}

// Initialize Cart Manager
const cartManager = new CartManager();

// Utility Functions
function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Navigation Functions
function viewProduct(productId) {
    // Save current product to session storage for product.html
    sessionStorage.setItem('currentProductId', productId);
    
    // Save to recently viewed
    let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed')) || [];
    recentlyViewed = recentlyViewed.filter(id => id !== productId);
    recentlyViewed.unshift(productId);
    if (recentlyViewed.length > 10) recentlyViewed.pop();
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
    
    // Navigate to product page
    window.location.href = `product.html?id=${productId}`;
}

function filterByCategory(category) {
    cartManager.showNotification(`Filtering by ${category}`, 'info');
    // Implementation depends on your filtering logic
}

function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.toggle('active');
        if (cartSidebar.classList.contains('active')) {
            cartManager.renderCartItems();
        }
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Cart button event listeners
    const cartButtons = document.querySelectorAll('#cart-btn, .cart-btn');
    cartButtons.forEach(btn => {
        btn.addEventListener('click', toggleCart);
    });

    // Close cart button
    const closeCartBtn = document.getElementById('close-cart');
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', toggleCart);
    }

    // Search functionality
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(e) {
            const searchTerm = e.target.value.toLowerCase();
            if (searchTerm.length > 2) {
                const filtered = products.filter(product => 
                    product.name.toLowerCase().includes(searchTerm) ||
                    product.category.toLowerCase().includes(searchTerm) ||
                    product.description.toLowerCase().includes(searchTerm)
                );
                cartManager.renderProductsGrid(filtered, 'products-grid');
            } else if (searchTerm.length === 0) {
                cartManager.renderProductsGrid(cartManager.filterProducts(), 'products-grid');
            }
        }, 300));
    }

    // Sort functionality
    const sortSelect = document.getElementById('sort-products');
    if (sortSelect) {
        sortSelect.addEventListener('change', function(e) {
            const filtered = cartManager.filterProducts(null, e.target.value);
            cartManager.renderProductsGrid(filtered, 'products-grid');
        });
    }

    // Menu toggle for mobile
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            const navLinks = document.querySelector('.nav-links');
            navLinks.classList.toggle('active');
        });
    }

    // Close cart when clicking outside
    document.addEventListener('click', function(event) {
        const cartSidebar = document.getElementById('cart-sidebar');
        const cartBtn = document.getElementById('cart-btn');
        
        if (cartSidebar && cartSidebar.classList.contains('active') && 
            !cartSidebar.contains(event.target) && 
            event.target !== cartBtn && 
            !cartBtn.contains(event.target)) {
            cartSidebar.classList.remove('active');
        }
    });

    // Load more products button
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            // In a real app, you would fetch more products from an API
            cartManager.showNotification('Loading more products...', 'info');
            // Simulate loading
            setTimeout(() => {
                cartManager.showNotification('No more products to load', 'info');
            }, 1000);
        });
    }

    // Initialize homepage
    if (document.getElementById('products-grid')) {
        // Render categories
        const categoriesGrid = document.getElementById('categories-grid');
        if (categoriesGrid) {
            categoriesGrid.innerHTML = categories.map(category => cartManager.renderCategoryCard(category)).join('');
        }

        // Render products
        const featuredProducts = products.filter(p => p.isFeatured);
        cartManager.renderProductsGrid(featuredProducts, 'products-grid');

        // Render deals
        const deals = products.filter(p => p.isOnSale);
        cartManager.renderProductsGrid(deals.slice(0, 4), 'deals-grid');

        // Render testimonials
        const testimonialsSlider = document.getElementById('testimonials-slider');
        if (testimonialsSlider) {
            testimonialsSlider.innerHTML = testimonials.map(testimonial => `
                <div class="testimonial-card">
                    <div class="testimonial-rating">
                        ${cartManager.renderStars(testimonial.rating)}
                    </div>
                    <p class="testimonial-text">"${testimonial.text}"</p>
                    <div class="testimonial-author">
                        <strong>${testimonial.name}</strong>
                        <span>${new Date(testimonial.date).toLocaleDateString()}</span>
                    </div>
                </div>
            `).join('');
        }
    }
});