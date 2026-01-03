// Authentication Module

// API URL (Update this to your server URL)
const API_URL = 'http://localhost:3000';
// const API_URL = 'https://your-domain.com/api';

// DOM Elements
const elements = {
    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),
    
    // Login Form
    loginUsername: document.getElementById('login-username'),
    loginPassword: document.getElementById('login-password'),
    loginBtn: document.getElementById('login-btn'),
    loginUsernameError: document.getElementById('login-username-error'),
    loginPasswordError: document.getElementById('login-password-error'),
    
    // Register Form
    registerUsername: document.getElementById('register-username'),
    registerEmail: document.getElementById('register-email'),
    registerPassword: document.getElementById('register-password'),
    confirmPassword: document.getElementById('confirm-password'),
    profilePic: document.getElementById('profile-pic'),
    registerBtn: document.getElementById('register-btn'),
    registerUsernameError: document.getElementById('register-username-error'),
    registerEmailError: document.getElementById('register-email-error'),
    registerPasswordError: document.getElementById('register-password-error'),
    confirmPasswordError: document.getElementById('confirm-password-error'),
    passwordStrength: document.querySelector('.strength-bar'),
    strengthText: document.querySelector('.strength-text'),
    
    // Common
    togglePasswordBtns: document.querySelectorAll('.toggle-password'),
    notification: document.getElementById('notification'),
    notificationText: document.getElementById('notification-text')
};

// State
let currentUser = null;

// ============================================
// 1. TAB SWITCHING
// ============================================

elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all tabs
        elements.tabBtns.forEach(b => b.classList.remove('active'));
        elements.loginForm.classList.remove('active');
        elements.registerForm.classList.remove('active');
        
        // Add active class to clicked tab
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        
        if (tab === 'login') {
            elements.loginForm.classList.add('active');
        } else {
            elements.registerForm.classList.add('active');
        }
        
        // Clear all errors
        clearErrors();
    });
});

// ============================================
// 2. FORM VALIDATION
// ============================================

// Password strength checker
elements.registerPassword.addEventListener('input', function() {
    const password = this.value;
    let strength = 0;
    let message = '';
    let color = '#dc3545';
    
    // Check length
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Check complexity
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Determine strength level
    if (strength <= 2) {
        message = 'Weak';
        color = '#dc3545';
    } else if (strength <= 4) {
        message = 'Medium';
        color = '#ffc107';
    } else {
        message = 'Strong';
        color = '#28a745';
    }
    
    // Update UI
    elements.passwordStrength.style.width = `${(strength / 5) * 100}%`;
    elements.passwordStrength.style.backgroundColor = color;
    elements.strengthText.textContent = message;
    elements.strengthText.style.color = color;
});

// Toggle password visibility
elements.togglePasswordBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        const targetId = this.dataset.target;
        const input = document.getElementById(targetId);
        const icon = this.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });
});

// ============================================
// 3. REGISTRATION
// ============================================

elements.registerBtn.addEventListener('click', async function(e) {
    e.preventDefault();
    
    // Get form values
    const username = elements.registerUsername.value.trim();
    const email = elements.registerEmail.value.trim();
    const password = elements.registerPassword.value;
    const confirmPassword = elements.confirmPassword.value;
    const profilePic = elements.profilePic.value.trim();
    const terms = document.getElementById('terms').checked;
    
    // Clear previous errors
    clearErrors();
    
    // Validate form
    let isValid = true;
    
    // Username validation
    if (!username) {
        elements.registerUsernameError.textContent = 'Username is required';
        isValid = false;
    } else if (username.length < 3) {
        elements.registerUsernameError.textContent = 'Username must be at least 3 characters';
        isValid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        elements.registerUsernameError.textContent = 'Username can only contain letters, numbers, and underscores';
        isValid = false;
    }
    
    // Email validation
    if (!email) {
        elements.registerEmailError.textContent = 'Email is required';
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        elements.registerEmailError.textContent = 'Please enter a valid email';
        isValid = false;
    }
    
    // Password validation
    if (!password) {
        elements.registerPasswordError.textContent = 'Password is required';
        isValid = false;
    } else if (password.length < 8) {
        elements.registerPasswordError.textContent = 'Password must be at least 8 characters';
        isValid = false;
    }
    
    // Confirm password validation
    if (password !== confirmPassword) {
        elements.confirmPasswordError.textContent = 'Passwords do not match';
        isValid = false;
    }
    
    // Terms validation
    if (!terms) {
        showNotification('Please agree to the Terms of Service', 'error');
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    this.disabled = true;
    
    try {
        // In a real app, you would send this to your backend
        // For demo purposes, we'll simulate the API call
        
        // Check if user already exists (simulated)
        const users = JSON.parse(localStorage.getItem('chat_users') || '[]');
        const userExists = users.some(user => 
            user.username === username || user.email === email
        );
        
        if (userExists) {
            throw new Error('Username or email already exists');
        }
        
        // Create user object
        const newUser = {
            id: generateId(),
            username: username,
            email: email,
            password: btoa(password), // Simple encoding for demo (use bcrypt in production)
            profilePic: profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=667eea&color=fff`,
            status: 'online',
            lastSeen: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            isOnline: true
        };
        
        // Save user to localStorage (in real app, send to backend)
        users.push(newUser);
        localStorage.setItem('chat_users', JSON.stringify(users));
        
        // Save current user
        localStorage.setItem('current_user', JSON.stringify({
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            profilePic: newUser.profilePic
        }));
        
        // Show success message
        showNotification('Account created successfully! Redirecting...', 'success');
        
        // Redirect to chat after 2 seconds
        setTimeout(() => {
            window.location.href = 'chat.html';
        }, 2000);
        
    } catch (error) {
        console.error('Registration error:', error);
        showNotification(error.message || 'Registration failed. Please try again.', 'error');
        
        // Reset button
        this.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
        this.disabled = false;
    }
});

// ============================================
// 4. LOGIN
// ============================================

elements.loginBtn.addEventListener('click', async function(e) {
    e.preventDefault();
    
    // Get form values
    const username = elements.loginUsername.value.trim();
    const password = elements.loginPassword.value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    // Clear previous errors
    clearErrors();
    
    // Validate form
    let isValid = true;
    
    if (!username) {
        elements.loginUsernameError.textContent = 'Username is required';
        isValid = false;
    }
    
    if (!password) {
        elements.loginPasswordError.textContent = 'Password is required';
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    this.disabled = true;
    
    try {
        // In a real app, you would send this to your backend
        // For demo purposes, we'll check localStorage
        
        const users = JSON.parse(localStorage.getItem('chat_users') || '[]');
        
        // Check for demo user
        let user;
        if (username === 'demo_user' && password === 'demo123') {
            user = {
                id: 'demo_001',
                username: 'demo_user',
                email: 'demo@example.com',
                profilePic: 'https://ui-avatars.com/api/?name=Demo+User&background=667eea&color=fff',
                status: 'online',
                isOnline: true
            };
        } else {
            // Find user
            user = users.find(u => 
                (u.username === username || u.email === username) && 
                atob(u.password) === password // Simple decoding for demo
            );
        }
        
        if (!user) {
            throw new Error('Invalid username or password');
        }
        
        // Update user status
        user.isOnline = true;
        user.lastSeen = new Date().toISOString();
        
        // Save updated user
        if (username !== 'demo_user') {
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = user;
                localStorage.setItem('chat_users', JSON.stringify(users));
            }
        }
        
        // Save current user
        localStorage.setItem('current_user', JSON.stringify({
            id: user.id,
            username: user.username,
            email: user.email,
            profilePic: user.profilePic,
            status: user.status
        }));
        
        // Remember me
        if (rememberMe) {
            localStorage.setItem('remember_me', 'true');
        }
        
        // Show success message
        showNotification('Login successful! Redirecting...', 'success');
        
        // Redirect to chat
        setTimeout(() => {
            window.location.href = 'chat.html';
        }, 1000);
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.message || 'Login failed. Please try again.', 'error');
        
        // Reset button
        this.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        this.disabled = false;
    }
});

// ============================================
// 5. HELPER FUNCTIONS
// ============================================

function clearErrors() {
    // Clear all error messages
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => el.textContent = '');
}

function showNotification(message, type = 'info') {
    elements.notificationText.textContent = message;
    
    // Set color based on type
    if (type === 'success') {
        elements.notification.style.background = '#28a745';
    } else if (type === 'error') {
        elements.notification.style.background = '#dc3545';
    } else {
        elements.notification.style.background = '#333';
    }
    
    // Show notification
    elements.notification.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 3000);
}

function generateId() {
    return 'user_' + Math.random().toString(36).substr(2, 9);
}

// ============================================
// 6. INITIALIZATION
// ============================================

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
    const rememberMe = localStorage.getItem('remember_me') === 'true';
    
    if (currentUser && rememberMe) {
        // Auto-redirect to chat
        window.location.href = 'chat.html';
    }
    
    // Add demo credentials autofill
    const demoBtn = document.createElement('button');
    demoBtn.className = 'btn-secondary';
    demoBtn.style.marginTop = '10px';
    demoBtn.innerHTML = '<i class="fas fa-magic"></i> Fill Demo Credentials';
    demoBtn.addEventListener('click', function() {
        elements.loginUsername.value = 'demo_user';
        elements.loginPassword.value = 'demo123';
    });
    
    document.querySelector('.demo-credentials').appendChild(demoBtn);
});

// Password validation on blur
elements.confirmPassword.addEventListener('blur', function() {
    const password = elements.registerPassword.value;
    const confirm = this.value;
    
    if (password && confirm && password !== confirm) {
        elements.confirmPasswordError.textContent = 'Passwords do not match';
    } else {
        elements.confirmPasswordError.textContent = '';
    }
});

// Auto-switch to login if coming from registration
if (window.location.search.includes('registered=true')) {
    elements.tabBtns[0].click();
    showNotification('Registration successful! Please login.', 'success');
}