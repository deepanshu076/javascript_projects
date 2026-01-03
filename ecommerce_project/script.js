// Main Application Controller
class ECommerceApp {
    constructor() {
        this.cartManager = cartManager; // Use the global cartManager
        this.currentView = 'grid';
        this.productsPerPage = 8;
        this.currentPage = 1;
        this.init();
    }

    init() {
        this.bindEvents();
        this.initializeViews();
    }

    bindEvents() {
        // View toggle buttons
        const viewButtons = document.querySelectorAll('.view-btn');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.toggleView(view);
            });
        });

        // Quick view functionality
        document.addEventListener('click', (e) => {
            if (e.target.closest('.quick-view-btn')) {
                const productId = parseInt(e.target.closest('.product-card').dataset.id);
                this.showQuickView(productId);
            }
        });

        // Add to cart from quick view
        document.addEventListener('click', (e) => {
            if (e.target.closest('#quick-view-add-to-cart')) {
                const productId = parseInt(e.target.closest('.modal-content').dataset.productId);
                const quantity = parseInt(document.getElementById('quick-view-quantity').value);
                this.cartManager.addToCart(productId, quantity);
                this.closeQuickView();
            }
        });

        // Modal close functionality
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal') || e.target.closest('.close-modal')) {
                this.closeQuickView();
            }
        });

        // Escape key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeQuickView();
                const cartSidebar = document.getElementById('cart-sidebar');
                if (cartSidebar && cartSidebar.classList.contains('active')) {
                    cartSidebar.classList.remove('active');
                }
            }
        });
    }

    initializeViews() {
        // Set up product grid view
        if (document.getElementById('products-grid')) {
            this.toggleView('grid');
        }

        // Initialize any other page-specific views
        this.initializePageSpecificFeatures();
    }

    toggleView(view) {
        if (view === this.currentView) return;

        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        this.currentView = view;
        productsGrid.className = `products-grid ${view}-view`;

        // Re-render products with new view
        const products = this.cartManager.filterProducts();
        this.cartManager.renderProductsGrid(products, 'products-grid');
    }

    showQuickView(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.getElementById('quick-view-modal');
        const modalContent = modal.querySelector('.modal-content');

        const isOnSale = product.isOnSale && product.originalPrice > product.price;
        const discount = isOnSale ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

        modalContent.innerHTML = `
            <button class="close-modal">&times;</button>
            <div class="quick-view-content" data-product-id="${product.id}">
                <div class="quick-view-images">
                    <div class="main-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                </div>
                <div class="quick-view-info">
                    <h2>${product.name}</h2>
                    <div class="quick-view-meta">
                        <div class="quick-view-rating">
                            ${this.cartManager.renderStars(product.rating)}
                            <span>(${product.reviews} reviews)</span>
                        </div>
                        <span class="quick-view-category">${product.category}</span>
                    </div>
                    <div class="quick-view-price">
                        <span class="current">$${product.price.toFixed(2)}</span>
                        ${isOnSale ? `
                            <span class="original">$${product.originalPrice.toFixed(2)}</span>
                            <span class="discount">-${discount}%</span>
                        ` : ''}
                    </div>
                    <p class="quick-view-description">${product.description}</p>
                    <div class="quick-view-features">
                        <h4>Key Features:</h4>
                        <ul>
                            ${product.features.slice(0, 3).map(feature => `<li>${feature}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="quick-view-stock">
                        <span class="${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                            ${product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                        </span>
                    </div>
                    <div class="quick-view-actions">
                        <div class="quantity-selector">
                            <button class="qty-btn" onclick="this.nextElementSibling.stepDown()">-</button>
                            <input type="number" id="quick-view-quantity" value="1" min="1" max="${product.stock}">
                            <button class="qty-btn" onclick="this.previousElementSibling.stepUp()">+</button>
                        </div>
                        <button class="btn btn-primary" id="quick-view-add-to-cart" ${product.stock === 0 ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                        <button class="btn btn-secondary" onclick="viewProduct(${product.id})">
                            <i class="fas fa-external-link-alt"></i> View Details
                        </button>
                    </div>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    closeQuickView() {
        const modal = document.getElementById('quick-view-modal');
        modal.classList.remove('active');
    }

    initializePageSpecificFeatures() {
        // Home page features
        if (document.getElementById('hero')) {
            this.initializeHomePage();
        }

        // Product page features
        if (document.getElementById('product-details')) {
            this.initializeProductPage();
        }

        // Cart page features
        if (document.getElementById('cart-page')) {
            this.initializeCartPage();
        }
    }

    initializeHomePage() {
        // Initialize any home page specific features
        console.log('Home page initialized');
    }

    initializeProductPage() {
        // This will be implemented in product.js
        console.log('Product page initialized');
    }

    initializeCartPage() {
        // This will be implemented in cart.js
        console.log('Cart page initialized');
    }

    // Search functionality
    searchProducts(query) {
        return products.filter(product => {
            const searchableText = `${product.name} ${product.description} ${product.category} ${product.brand}`.toLowerCase();
            return searchableText.includes(query.toLowerCase());
        });
    }

    // Filter products by multiple criteria
    filterProductsByCriteria(filters) {
        return products.filter(product => {
            if (filters.category && product.category !== filters.category) return false;
            if (filters.minPrice && product.price < filters.minPrice) return false;
            if (filters.maxPrice && product.price > filters.maxPrice) return false;
            if (filters.minRating && product.rating < filters.minRating) return false;
            if (filters.inStockOnly && product.stock === 0) return false;
            if (filters.onSaleOnly && !product.isOnSale) return false;
            return true;
        });
    }
}

// Initialize the application
const app = new ECommerceApp();

// Global functions for HTML onclick attributes
function addToCartGlobal(productId, quantity = 1) {
    cartManager.addToCart(productId, quantity);
}

function viewProductGlobal(productId) {
    viewProduct(productId);
}

function toggleCartGlobal() {
    toggleCart();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CartManager, ECommerceApp };
}