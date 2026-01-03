// LocalStorage Management for Blog Platform
class StorageManager {
    constructor() {
        this.USERS_KEY = 'blogspace_users';
        this.POSTS_KEY = 'blogspace_posts';
        this.CURRENT_USER_KEY = 'blogspace_current_user';
        this.init();
    }

    init() {
        // Initialize storage if empty
        if (!this.getUsers()) {
            this.saveUsers([]);
        }
        if (!this.getPosts()) {
            this.savePosts([]);
        }
    }

    // User Management
    getUsers() {
        return JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
    }

    saveUsers(users) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.saveUsers(users);
    }

    findUserByEmail(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    }

    findUserById(id) {
        const users = this.getUsers();
        return users.find(user => user.id === id);
    }

    updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(user => user.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            this.saveUsers(users);
            return true;
        }
        return false;
    }

    // Post Management
    getPosts() {
        return JSON.parse(localStorage.getItem(this.POSTS_KEY)) || [];
    }

    savePosts(posts) {
        localStorage.setItem(this.POSTS_KEY, JSON.stringify(posts));
    }

    getPostById(id) {
        const posts = this.getPosts();
        return posts.find(post => post.id === id);
    }

    getPostsByAuthor(authorId) {
        const posts = this.getPosts();
        return posts.filter(post => post.authorId === authorId);
    }

    getPublishedPosts() {
        const posts = this.getPosts();
        return posts.filter(post => post.status === 'published');
    }

    getDraftsByAuthor(authorId) {
        const posts = this.getPosts();
        return posts.filter(post => 
            post.authorId === authorId && post.status === 'draft'
        );
    }

    getFeaturedPosts() {
        const posts = this.getPublishedPosts();
        return posts.filter(post => post.featured);
    }

    getPostsByCategory(category) {
        const posts = this.getPublishedPosts();
        return posts.filter(post => post.category === category);
    }

    addPost(post) {
        const posts = this.getPosts();
        posts.push(post);
        this.savePosts(posts);
    }

    updatePost(id, updates) {
        const posts = this.getPosts();
        const index = posts.findIndex(post => post.id === id);
        if (index !== -1) {
            posts[index] = { ...posts[index], ...updates };
            this.savePosts(posts);
            return true;
        }
        return false;
    }

    deletePost(id) {
        const posts = this.getPosts();
        const filtered = posts.filter(post => post.id !== id);
        this.savePosts(filtered);
        return posts.length !== filtered.length;
    }

    incrementPostViews(id) {
        const posts = this.getPosts();
        const index = posts.findIndex(post => post.id === id);
        if (index !== -1) {
            posts[index].views = (posts[index].views || 0) + 1;
            this.savePosts(posts);
            return true;
        }
        return false;
    }

    // Session Management
    setCurrentUser(user) {
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem(this.CURRENT_USER_KEY));
    }

    clearCurrentUser() {
        localStorage.removeItem(this.CURRENT_USER_KEY);
    }

    isAuthenticated() {
        return !!this.getCurrentUser();
    }

    // Search and Filter
    searchPosts(query) {
        const posts = this.getPublishedPosts();
        const searchTerm = query.toLowerCase();
        
        return posts.filter(post => {
            return (
                post.title.toLowerCase().includes(searchTerm) ||
                post.excerpt.toLowerCase().includes(searchTerm) ||
                post.content.toLowerCase().includes(searchTerm) ||
                post.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        });
    }

    // Categories
    getAllCategories() {
        const posts = this.getPublishedPosts();
        const categories = {};
        
        posts.forEach(post => {
            if (post.category) {
                categories[post.category] = (categories[post.category] || 0) + 1;
            }
        });
        
        return Object.entries(categories).map(([name, count]) => ({
            name,
            count,
            slug: name.toLowerCase().replace(/\s+/g, '-')
        }));
    }

    // Statistics
    getUserStats(userId) {
        const userPosts = this.getPostsByAuthor(userId);
        
        return {
            totalPosts: userPosts.length,
            publishedPosts: userPosts.filter(p => p.status === 'published').length,
            draftPosts: userPosts.filter(p => p.status === 'draft').length,
            totalViews: userPosts.reduce((sum, post) => sum + (post.views || 0), 0)
        };
    }

    // Generate unique IDs
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Data Validation
    validateUser(user) {
        const errors = [];
        
        if (!user.name?.trim()) errors.push('Name is required');
        if (!user.email?.trim()) errors.push('Email is required');
        if (!this.isValidEmail(user.email)) errors.push('Invalid email format');
        if (!user.password) errors.push('Password is required');
        if (user.password && user.password.length < 6) {
            errors.push('Password must be at least 6 characters');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    validatePost(post) {
        const errors = [];
        
        if (!post.title?.trim()) errors.push('Title is required');
        if (!post.content?.trim()) errors.push('Content is required');
        if (!post.category?.trim()) errors.push('Category is required');
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Export/Import (for backup)
    exportData() {
        return {
            users: this.getUsers(),
            posts: this.getPosts()
        };
    }

    importData(data) {
        if (data.users) this.saveUsers(data.users);
        if (data.posts) this.savePosts(data.posts);
    }

    // Clear all data (for testing)
    clearAll() {
        localStorage.removeItem(this.USERS_KEY);
        localStorage.removeItem(this.POSTS_KEY);
        localStorage.removeItem(this.CURRENT_USER_KEY);
        this.init();
    }
}

// Initialize Storage Manager
const storage = new StorageManager();