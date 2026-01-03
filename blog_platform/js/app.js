// Main Application Controller
class BlogApp {
    constructor() {
        this.storage = storage;
        this.auth = auth;
        this.blog = blogManager;
        this.init();
    }

    init() {
        this.bindEvents();
        this.initializePage();
    }

    bindEvents() {
        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.searchPosts(e.target.value);
            }, 300));
        }

        // Clear search button
        const clearSearchBtn = document.getElementById('clear-search');
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                searchInput.value = '';
                this.blog.loadPosts();
            });
        }

        // Initialize modals
        this.initModals();

        // Initialize dropdowns
        this.initDropdowns();

        // Initialize tooltips
        this.initTooltips();
    }

    initializePage() {
        // Check current page and initialize specific features
        const path = window.location.pathname;
        
        if (path.includes('index.html') || path === '/') {
            this.initHomePage();
        } else if (path.includes('dashboard.html')) {
            this.initDashboard();
        } else if (path.includes('post.html')) {
            this.initPostPage();
        } else if (path.includes('create-post.html') || path.includes('edit-post.html')) {
            this.initEditor();
        }
    }

    initHomePage() {
        // Initialize any home page specific features
        console.log('Home page initialized');
    }

    initDashboard() {
        // Refresh user posts when visiting dashboard
        if (this.auth.isAuthenticated()) {
            this.blog.loadUserPosts();
        }
    }

    initPostPage() {
        // Add comment functionality
        this.initComments();
    }

    initEditor() {
        // Initialize markdown editor if present
        if (typeof SimpleMDE !== 'undefined') {
            this.initMarkdownEditor();
        }
    }

    initMarkdownEditor() {
        // Markdown editor is already initialized in create-post.html
        console.log('Markdown editor initialized');
    }

    initComments() {
        const commentForm = document.getElementById('comment-form');
        if (commentForm) {
            commentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addComment();
            });
        }
    }

    addComment() {
        if (!this.auth.isAuthenticated()) {
            this.showNotification('Please login to comment', 'info');
            return;
        }

        const commentInput = document.getElementById('comment-input');
        const comment = commentInput.value.trim();
        
        if (!comment) {
            this.showNotification('Please enter a comment', 'error');
            return;
        }

        // Get post ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        
        if (!postId) return;

        // In a real app, you would save this to a database
        // For now, just show a notification
        this.showNotification('Comment added!', 'success');
        commentInput.value = '';
        
        // Update comment count
        const post = this.storage.getPostById(postId);
        if (post) {
            this.storage.updatePost(postId, {
                comments: (post.comments || 0) + 1
            });
        }
    }

    searchPosts(query) {
        if (query.length < 2) {
            this.blog.loadPosts();
            return;
        }

        const results = this.storage.searchPosts(query);
        const postsGrid = document.getElementById('posts-grid');
        
        if (!postsGrid) return;

        if (results.length === 0) {
            postsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No results found</h3>
                    <p>Try different keywords</p>
                </div>
            `;
        } else {
            postsGrid.innerHTML = results.map(post => this.blog.renderPostCard(post)).join('');
        }
    }

    initModals() {
        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
        });
    }

    initDropdowns() {
        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
                    menu.classList.remove('show');
                });
            }
        });
    }

    initTooltips() {
        // Simple tooltip implementation
        const tooltipElements = document.querySelectorAll('[data-tooltip]');
        tooltipElements.forEach(el => {
            el.addEventListener('mouseenter', (e) => {
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = e.currentTarget.dataset.tooltip;
                document.body.appendChild(tooltip);
                
                const rect = e.currentTarget.getBoundingClientRect();
                tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;
                tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
                
                e.currentTarget._tooltip = tooltip;
            });
            
            el.addEventListener('mouseleave', (e) => {
                if (e.currentTarget._tooltip) {
                    e.currentTarget._tooltip.remove();
                    delete e.currentTarget._tooltip;
                }
            });
        });
    }

    debounce(func, wait) {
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

    showNotification(message, type = 'success') {
        this.blog.showNotification(message, type);
    }

    // Utility functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    truncateText(text, length = 100) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }

    // Data export/import
    exportData() {
        const data = this.storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `blogspace-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.storage.importData(data);
                this.showNotification('Data imported successfully!', 'success');
                
                // Reload page to show imported data
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } catch (error) {
                this.showNotification('Invalid backup file', 'error');
            }
        };
        reader.readAsText(file);
    }

    // Clear all data (for testing)
    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            this.storage.clearAll();
            this.showNotification('All data cleared', 'info');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
    }
}

// Initialize the application
const app = new BlogApp();

// Global functions for HTML onclick attributes
function deletePost(postId) {
    blogManager.deletePostPrompt(postId);
}

function filterByCategory(category) {
    blogManager.filterByCategory(category);
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

// Check for saved dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// Add CSS for dark mode
const darkModeStyles = `
    .dark-mode {
        --bg-primary: #1a202c;
        --bg-secondary: #2d3748;
        --bg-tertiary: #4a5568;
        --text-primary: #f7fafc;
        --text-secondary: #cbd5e0;
        --text-muted: #a0aec0;
        --border-color: #4a5568;
    }
    
    .dark-mode .navbar,
    .dark-mode .footer,
    .dark-mode .post-card,
    .dark-mode .modal-content {
        background: var(--bg-primary);
        border-color: var(--border-color);
    }
    
    .dark-mode input,
    .dark-mode select,
    .dark-mode textarea {
        background: var(--bg-secondary);
        border-color: var(--border-color);
        color: var(--text-primary);
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = darkModeStyles;
document.head.appendChild(styleSheet);