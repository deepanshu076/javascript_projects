// Authentication System
class AuthManager {
    constructor() {
        this.storage = storage;
        this.currentUser = null;
        this.init();
    }

    init() {
        // Load current user from storage
        this.currentUser = this.storage.getCurrentUser();
        this.updateUI();
        
        // Protect routes
        this.protectRoutes();
    }

    // User Registration
    register(userData) {
        const validation = this.storage.validateUser(userData);
        if (!validation.isValid) {
            return {
                success: false,
                errors: validation.errors
            };
        }

        // Check if user already exists
        if (this.storage.findUserByEmail(userData.email)) {
            return {
                success: false,
                errors: ['User with this email already exists']
            };
        }

        // Create new user
        const user = {
            id: this.storage.generateId(),
            name: userData.name.trim(),
            email: userData.email.toLowerCase().trim(),
            password: this.hashPassword(userData.password),
            role: 'user',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=4f46e5&color=fff`,
            joinedAt: new Date().toISOString(),
            bio: '',
            website: ''
        };

        this.storage.addUser(user);
        
        // Auto login after registration
        return this.login(userData.email, userData.password);
    }

    // User Login
    login(email, password, rememberMe = false) {
        const user = this.storage.findUserByEmail(email.toLowerCase().trim());
        
        if (!user) {
            return {
                success: false,
                errors: ['User not found']
            };
        }

        if (user.password !== this.hashPassword(password)) {
            return {
                success: false,
                errors: ['Invalid password']
            };
        }

        // Remove password from user object before storing
        const { password: _, ...userWithoutPassword } = user;
        
        // Set current user
        this.currentUser = userWithoutPassword;
        this.storage.setCurrentUser(userWithoutPassword);
        
        if (rememberMe) {
            localStorage.setItem('remember_me', 'true');
        }

        this.updateUI();
        
        return {
            success: true,
            user: userWithoutPassword
        };
    }

    // User Logout
    logout() {
        this.currentUser = null;
        this.storage.clearCurrentUser();
        localStorage.removeItem('remember_me');
        this.updateUI();
        
        // Redirect to home page
        window.location.href = 'index.html';
    }

    // Update current user
    updateProfile(updates) {
        if (!this.currentUser) return false;

        const updated = this.storage.updateUser(this.currentUser.id, updates);
        if (updated) {
            this.currentUser = { ...this.currentUser, ...updates };
            this.storage.setCurrentUser(this.currentUser);
            this.updateUI();
            return true;
        }
        return false;
    }

    // Change password
    changePassword(oldPassword, newPassword) {
        if (!this.currentUser) return false;

        const user = this.storage.findUserById(this.currentUser.id);
        if (user.password !== this.hashPassword(oldPassword)) {
            return {
                success: false,
                error: 'Current password is incorrect'
            };
        }

        if (newPassword.length < 6) {
            return {
                success: false,
                error: 'New password must be at least 6 characters'
            };
        }

        const updated = this.storage.updateUser(this.currentUser.id, {
            password: this.hashPassword(newPassword)
        });

        return {
            success: updated,
            message: 'Password updated successfully'
        };
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.currentUser;
    }

    // Check if user is admin
    isAdmin() {
        return this.currentUser?.role === 'admin';
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Password hashing (simple implementation - in real app use bcrypt)
    hashPassword(password) {
        // Simple hash for demo - In production, use proper hashing
        return btoa(password + 'blogspace_salt');
    }

    // Update UI based on auth status
    updateUI() {
        const authLinks = document.getElementById('auth-links');
        const writePostBtn = document.getElementById('write-post-btn');
        const usernameElement = document.getElementById('username');
        const userMenu = document.querySelector('.user-menu');

        if (authLinks) {
            if (this.currentUser) {
                authLinks.innerHTML = `
                    <div class="user-menu">
                        <button class="user-btn" id="user-menu-btn">
                            <img src="${this.currentUser.avatar}" alt="${this.currentUser.name}" class="user-avatar">
                            <span>${this.currentUser.name}</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="dropdown-menu" id="user-dropdown">
                            <a href="dashboard.html" class="dropdown-item">
                                <i class="fas fa-tachometer-alt"></i> Dashboard
                            </a>
                            <a href="profile.html" class="dropdown-item">
                                <i class="fas fa-user"></i> Profile
                            </a>
                            <div class="dropdown-divider"></div>
                            <a href="#" class="dropdown-item" id="logout-link">
                                <i class="fas fa-sign-out-alt"></i> Logout
                            </a>
                        </div>
                    </div>
                `;

                // Add event listeners for dropdown
                const userMenuBtn = document.getElementById('user-menu-btn');
                const dropdown = document.getElementById('user-dropdown');
                const logoutLink = document.getElementById('logout-link');

                if (userMenuBtn && dropdown) {
                    userMenuBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        dropdown.classList.toggle('show');
                    });

                    // Close dropdown when clicking outside
                    document.addEventListener('click', () => {
                        dropdown.classList.remove('show');
                    });
                }

                if (logoutLink) {
                    logoutLink.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.logout();
                    });
                }
            } else {
                authLinks.innerHTML = `
                    <a href="login.html" class="btn btn-outline btn-sm">
                        <i class="fas fa-sign-in-alt"></i> Login
                    </a>
                    <a href="register.html" class="btn btn-primary btn-sm">
                        <i class="fas fa-user-plus"></i> Sign Up
                    </a>
                `;
            }
        }

        // Update write post button
        if (writePostBtn) {
            if (this.currentUser) {
                writePostBtn.href = 'create-post.html';
            } else {
                writePostBtn.href = 'login.html';
                writePostBtn.onclick = (e) => {
                    e.preventDefault();
                    this.showLoginPrompt();
                };
            }
        }

        // Update username in dashboard
        if (usernameElement && this.currentUser) {
            usernameElement.textContent = this.currentUser.name;
        }

        // Show/hide user menu
        if (userMenu) {
            userMenu.style.display = this.currentUser ? 'block' : 'none';
        }
    }

    // Protect routes that require authentication
    protectRoutes() {
        const protectedRoutes = [
            'dashboard.html',
            'create-post.html',
            'edit-post.html',
            'profile.html'
        ];

        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedRoutes.includes(currentPage) && !this.isAuthenticated()) {
            // Redirect to login page
            window.location.href = `login.html?redirect=${encodeURIComponent(window.location.href)}`;
        }
    }

    // Show login prompt
    showLoginPrompt() {
        // Create a simple modal or redirect
        const redirectTo = window.location.pathname;
        window.location.href = `login.html?redirect=${encodeURIComponent(redirectTo)}`;
    }

    // Show notification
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
}

// Initialize Authentication Manager
const auth = new AuthManager();

// Form handlers
document.addEventListener('DOMContentLoaded', function() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('remember-me')?.checked || false;
            
            const result = auth.login(email, password, rememberMe);
            
            if (result.success) {
                auth.showNotification('Login successful!', 'success');
                
                // Redirect to dashboard or previous page
                setTimeout(() => {
                    const urlParams = new URLSearchParams(window.location.search);
                    const redirect = urlParams.get('redirect');
                    window.location.href = redirect || 'dashboard.html';
                }, 1000);
            } else {
                auth.showNotification(result.errors[0], 'error');
            }
        });

        // Toggle password visibility
        const togglePassword = document.getElementById('toggle-password');
        if (togglePassword) {
            togglePassword.addEventListener('click', function() {
                const passwordInput = document.getElementById('password');
                const icon = this.querySelector('i');
                
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                } else {
                    passwordInput.type = 'password';
                    icon.className = 'fas fa-eye';
                }
            });
        }
    }

    // Registration form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            // Validate passwords match
            if (password !== confirmPassword) {
                auth.showNotification('Passwords do not match', 'error');
                return;
            }
            
            const userData = { name, email, password };
            const result = auth.register(userData);
            
            if (result.success) {
                auth.showNotification('Registration successful!', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                auth.showNotification(result.errors[0], 'error');
            }
        });
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            auth.logout();
        });
    }

    // Menu toggle for mobile
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const navLinks = document.getElementById('nav-links');
            if (navLinks) {
                navLinks.classList.toggle('active');
            }
        });
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        const navLinks = document.getElementById('nav-links');
        const menuToggle = document.getElementById('menu-toggle');
        
        if (navLinks && menuToggle && 
            !navLinks.contains(e.target) && 
            !menuToggle.contains(e.target) &&
            navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
        }
    });
    
    // Close mobile menu when clicking on a nav link
    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
        navLinks.addEventListener('click', function(e) {
            if (e.target.closest('.nav-link')) {
                if (window.innerWidth <= 768) {
                    navLinks.classList.remove('active');
                }
            }
        });
    }
});