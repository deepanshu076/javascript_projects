// Blog Management System
class BlogManager {
    constructor() {
        this.storage = storage;
        this.auth = auth;
        this.currentUser = auth.getCurrentUser();
        this.init();
    }

    init() {
        this.loadCategories();
        
        // Load posts on home page
        if (document.getElementById('posts-grid')) {
            this.loadPosts();
        }
        
        // Load featured posts
        if (document.getElementById('featured-posts')) {
            this.loadFeaturedPosts();
        }
        
        // Load user posts on dashboard
        if (document.getElementById('posts-table-body')) {
            this.loadUserPosts();
        }
        
        // Initialize post form
        const postForm = document.getElementById('create-post-form');
        if (postForm) {
            this.initPostForm();
        }
        
        // Load single post
        if (window.location.pathname.includes('post.html')) {
            this.loadSinglePost();
        }
    }

    // Create new post
    createPost(postData) {
        if (!this.currentUser) {
            return {
                success: false,
                error: 'You must be logged in to create a post'
            };
        }

        const validation = this.storage.validatePost(postData);
        if (!validation.isValid) {
            return {
                success: false,
                errors: validation.errors
            };
        }

        const post = {
            id: this.storage.generateId(),
            title: postData.title.trim(),
            excerpt: postData.excerpt?.trim() || '',
            content: postData.content.trim(),
            category: postData.category,
            tags: postData.tags?.split(',').map(tag => tag.trim()).filter(tag => tag) || [],
            image: postData.image || `https://picsum.photos/seed/${Date.now()}/800/400`,
            authorId: this.currentUser.id,
            authorName: this.currentUser.name,
            authorAvatar: this.currentUser.avatar,
            status: postData.status || 'draft',
            featured: postData.featured || false,
            views: 0,
            likes: 0,
            comments: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            publishedAt: postData.status === 'published' ? new Date().toISOString() : null
        };

        this.storage.addPost(post);
        
        return {
            success: true,
            post,
            message: post.status === 'published' 
                ? 'Post published successfully!' 
                : 'Post saved as draft'
        };
    }

    // Update existing post
    updatePost(id, updates) {
        if (!this.currentUser) {
            return {
                success: false,
                error: 'You must be logged in to update a post'
            };
        }

        const post = this.storage.getPostById(id);
        if (!post) {
            return {
                success: false,
                error: 'Post not found'
            };
        }

        // Check if user owns the post or is admin
        if (post.authorId !== this.currentUser.id && !this.auth.isAdmin()) {
            return {
                success: false,
                error: 'You do not have permission to edit this post'
            };
        }

        const updatedData = {
            ...updates,
            updatedAt: new Date().toISOString()
        };

        // If changing status to published, set publish date
        if (updates.status === 'published' && post.status !== 'published') {
            updatedData.publishedAt = new Date().toISOString();
        }

        const success = this.storage.updatePost(id, updatedData);
        
        return {
            success,
            message: success 
                ? 'Post updated successfully!' 
                : 'Failed to update post'
        };
    }

    // Delete post
    deletePost(id) {
        if (!this.currentUser) {
            return {
                success: false,
                error: 'You must be logged in to delete a post'
            };
        }

        const post = this.storage.getPostById(id);
        if (!post) {
            return {
                success: false,
                error: 'Post not found'
            };
        }

        // Check if user owns the post or is admin
        if (post.authorId !== this.currentUser.id && !this.auth.isAdmin()) {
            return {
                success: false,
                error: 'You do not have permission to delete this post'
            };
        }

        const success = this.storage.deletePost(id);
        
        return {
            success,
            message: success 
                ? 'Post deleted successfully!' 
                : 'Failed to delete post'
        };
    }

    // Load all posts for home page
    loadPosts(sortBy = 'newest') {
        const postsGrid = document.getElementById('posts-grid');
        if (!postsGrid) return;

        let posts = this.storage.getPublishedPosts();

        // Sort posts
        switch(sortBy) {
            case 'newest':
                posts.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
                break;
            case 'oldest':
                posts.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
                break;
            case 'popular':
                posts.sort((a, b) => (b.views || 0) - (a.views || 0));
                break;
        }

        if (posts.length === 0) {
            postsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt"></i>
                    <h3>No posts yet</h3>
                    <p>Be the first to write a post!</p>
                </div>
            `;
            return;
        }

        postsGrid.innerHTML = posts.map(post => this.renderPostCard(post)).join('');
    }

    // Load featured posts
    loadFeaturedPosts() {
        const featuredGrid = document.getElementById('featured-posts');
        if (!featuredGrid) return;

        const featuredPosts = this.storage.getFeaturedPosts().slice(0, 3);
        
        if (featuredPosts.length === 0) {
            // If no featured posts, show recent posts
            const recentPosts = this.storage.getPublishedPosts()
                .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
                .slice(0, 3);
                
            featuredGrid.innerHTML = recentPosts.map(post => this.renderFeaturedCard(post)).join('');
        } else {
            featuredGrid.innerHTML = featuredPosts.map(post => this.renderFeaturedCard(post)).join('');
        }
    }

    // Load user posts for dashboard
    loadUserPosts() {
        const tableBody = document.getElementById('posts-table-body');
        const draftsGrid = document.getElementById('drafts-grid');
        
        if (!this.currentUser) return;

        const userPosts = this.storage.getPostsByAuthor(this.currentUser.id);
        
        // Update stats
        this.updateUserStats(userPosts);
        
        // Load published posts for table
        if (tableBody) {
            const publishedPosts = userPosts.filter(post => post.status === 'published')
                .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                .slice(0, 10);
            
            if (publishedPosts.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="empty-state">
                            <i class="fas fa-file-alt"></i>
                            <p>No posts yet. <a href="create-post.html">Create your first post</a></p>
                        </td>
                    </tr>
                `;
            } else {
                tableBody.innerHTML = publishedPosts.map(post => this.renderPostTableRow(post)).join('');
            }
        }
        
        // Load drafts
        if (draftsGrid) {
            const drafts = userPosts.filter(post => post.status === 'draft')
                .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            
            if (drafts.length === 0) {
                draftsGrid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-edit"></i>
                        <p>No drafts yet</p>
                    </div>
                `;
            } else {
                draftsGrid.innerHTML = drafts.map(draft => this.renderDraftCard(draft)).join('');
            }
        }
    }

    // Load single post
    loadSinglePost() {
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        
        if (!postId) {
            window.location.href = 'index.html';
            return;
        }
        
        const post = this.storage.getPostById(postId);
        if (!post) {
            window.location.href = 'index.html';
            return;
        }
        
        // Increment view count
        this.storage.incrementPostViews(postId);
        
        // Render post
        this.renderSinglePost(post);
        
        // Load related posts
        this.loadRelatedPosts(post);
    }

    // Initialize post creation/editing form
    initPostForm() {
        const form = document.getElementById('create-post-form');
        const saveDraftBtn = document.getElementById('save-draft-btn');
        const publishBtn = document.getElementById('publish-btn');
        
        // Check if editing existing post
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        const isEditing = !!postId;
        
        if (isEditing) {
            this.loadPostForEditing(postId);
        }
        
        // Save as draft
        if (saveDraftBtn) {
            saveDraftBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.savePost('draft');
            });
        }
        
        // Publish post
        if (publishBtn) {
            publishBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.savePost('published');
            });
        }
    }

    // Save post (create or update)
    savePost(status) {
        const form = document.getElementById('create-post-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const postData = {
            title: formData.get('title'),
            excerpt: formData.get('excerpt'),
            content: formData.get('content'),
            category: formData.get('category'),
            tags: formData.get('tags'),
            image: formData.get('image'),
            featured: document.getElementById('post-featured')?.checked || false,
            status: status
        };
        
        // Check if editing
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        
        let result;
        if (postId) {
            result = this.updatePost(postId, postData);
        } else {
            result = this.createPost(postData);
        }
        
        if (result.success) {
            this.showNotification(result.message, 'success');
            
            // Redirect after delay
            setTimeout(() => {
                if (status === 'published') {
                    window.location.href = `post.html?id=${result.post.id}`;
                } else {
                    window.location.href = 'dashboard.html';
                }
            }, 1500);
        } else {
            this.showNotification(result.error || result.errors?.[0], 'error');
        }
    }

    // Load post for editing
    loadPostForEditing(postId) {
        if (!this.currentUser) return;
        
        const post = this.storage.getPostById(postId);
        if (!post || post.authorId !== this.currentUser.id) {
            window.location.href = 'dashboard.html';
            return;
        }
        
        // Populate form fields
        document.getElementById('post-title').value = post.title;
        document.getElementById('post-excerpt').value = post.excerpt;
        document.getElementById('post-content').value = post.content;
        document.getElementById('post-category').value = post.category;
        document.getElementById('post-tags').value = post.tags?.join(', ') || '';
        document.getElementById('post-image').value = post.image || '';
        document.getElementById('post-featured').checked = post.featured || false;
        
        // Update form title
        const header = document.querySelector('.create-post-header h1');
        if (header) {
            header.innerHTML = `<i class="fas fa-edit"></i> Edit Post`;
        }
        
        // Update button text
        const publishBtn = document.getElementById('publish-btn');
        if (publishBtn) {
            publishBtn.innerHTML = `<i class="fas fa-save"></i> Update Post`;
        }
    }

    // Render post card for home page
    renderPostCard(post) {
        const date = new Date(post.publishedAt).toLocaleDateString();
        const excerpt = post.excerpt || post.content.substring(0, 150) + '...';
        
        return `
            <article class="post-card">
                <div class="post-image">
                    <img src="${post.image}" alt="${post.title}" loading="lazy">
                </div>
                <div class="post-content">
                    <div class="post-meta">
                        <span class="post-category">${post.category}</span>
                        <span class="post-date"><i class="far fa-calendar"></i> ${date}</span>
                    </div>
                    <h3 class="post-title">
                        <a href="post.html?id=${post.id}">${post.title}</a>
                    </h3>
                    <p class="post-excerpt">${excerpt}</p>
                    <div class="post-footer">
                        <div class="post-author">
                            <img src="${post.authorAvatar}" alt="${post.authorName}" class="author-avatar">
                            <span>${post.authorName}</span>
                        </div>
                        <a href="post.html?id=${post.id}" class="read-more">
                            Read More <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            </article>
        `;
    }

    // Render featured post card
    renderFeaturedCard(post) {
        const date = new Date(post.publishedAt).toLocaleDateString();
        
        return `
            <div class="featured-card">
                <div class="featured-image">
                    <img src="${post.image}" alt="${post.title}">
                    <div class="featured-badge">
                        <i class="fas fa-star"></i> Featured
                    </div>
                </div>
                <div class="featured-content">
                    <div class="post-meta">
                        <span class="post-category">${post.category}</span>
                        <span class="post-date">${date}</span>
                    </div>
                    <h3>
                        <a href="post.html?id=${post.id}">${post.title}</a>
                    </h3>
                    <a href="post.html?id=${post.id}" class="read-more">
                        Read Story <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        `;
    }

    // Render post table row for dashboard
    renderPostTableRow(post) {
        const date = new Date(post.updatedAt).toLocaleDateString();
        const statusClass = post.status === 'published' ? 'status-published' : 'status-draft';
        const statusText = post.status === 'published' ? 'Published' : 'Draft';
        
        return `
            <tr>
                <td>
                    <a href="post.html?id=${post.id}" class="post-title-link">
                        ${post.title}
                    </a>
                </td>
                <td>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td>${post.views || 0}</td>
                <td>${date}</td>
                <td>
                    <div class="action-buttons">
                        <a href="post.html?id=${post.id}" class="btn-icon" title="View">
                            <i class="fas fa-eye"></i>
                        </a>
                        <a href="edit-post.html?id=${post.id}" class="btn-icon" title="Edit">
                            <i class="fas fa-edit"></i>
                        </a>
                        <button class="btn-icon btn-danger" onclick="blogManager.deletePostPrompt('${post.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Render draft card
    renderDraftCard(post) {
        const date = new Date(post.updatedAt).toLocaleDateString();
        const excerpt = post.excerpt || post.content.substring(0, 100) + '...';
        
        return `
            <div class="draft-card">
                <h4>${post.title || 'Untitled Draft'}</h4>
                <p class="draft-excerpt">${excerpt}</p>
                <div class="draft-footer">
                    <span class="draft-date">Last edited: ${date}</span>
                    <div class="draft-actions">
                        <a href="edit-post.html?id=${post.id}" class="btn btn-sm btn-outline">
                            <i class="fas fa-edit"></i> Edit
                        </a>
                        <button class="btn btn-sm btn-danger" onclick="blogManager.deletePostPrompt('${post.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Render single post
    renderSinglePost(post) {
        const date = new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Convert markdown to HTML (simplified)
        const content = this.convertMarkdown(post.content);
        
        document.title = `${post.title} - BlogSpace`;
        
        const postContainer = document.querySelector('.single-post-container');
        if (postContainer) {
            postContainer.innerHTML = `
                <article class="single-post">
                    <header class="post-header">
                        <div class="post-meta">
                            <span class="post-category">${post.category}</span>
                            <span class="post-date"><i class="far fa-calendar"></i> ${date}</span>
                            <span class="post-views"><i class="far fa-eye"></i> ${post.views || 0} views</span>
                        </div>
                        <h1 class="post-title">${post.title}</h1>
                        <div class="post-author">
                            <img src="${post.authorAvatar}" alt="${post.authorName}" class="author-avatar-large">
                            <div>
                                <h4>${post.authorName}</h4>
                                <p>Published on ${date}</p>
                            </div>
                        </div>
                    </header>
                    
                    <div class="post-image-large">
                        <img src="${post.image}" alt="${post.title}">
                    </div>
                    
                    <div class="post-content">
                        ${content}
                    </div>
                    
                    <div class="post-tags">
                        ${post.tags?.map(tag => `<span class="tag">#${tag}</span>`).join('') || ''}
                    </div>
                    
                    <div class="post-actions">
                        <button class="btn btn-outline" id="like-btn">
                            <i class="far fa-heart"></i> Like (${post.likes || 0})
                        </button>
                        <button class="btn btn-outline" id="share-btn">
                            <i class="fas fa-share-alt"></i> Share
                        </button>
                        ${post.authorId === this.currentUser?.id ? `
                            <a href="edit-post.html?id=${post.id}" class="btn btn-secondary">
                                <i class="fas fa-edit"></i> Edit Post
                            </a>
                        ` : ''}
                    </div>
                </article>
            `;
            
            // Add event listeners
            this.addPostEventListeners(post);
        }
    }

    // Load categories
    loadCategories() {
        const categoriesGrid = document.getElementById('categories-grid');
        if (!categoriesGrid) return;

        const categories = this.storage.getAllCategories();
        
        categoriesGrid.innerHTML = categories.map(category => `
            <div class="category-card" onclick="blogManager.filterByCategory('${category.name}')">
                <div class="category-icon">
                    <i class="fas fa-folder"></i>
                </div>
                <h3>${category.name}</h3>
                <p>${category.count} posts</p>
            </div>
        `).join('');
    }

    // Load related posts
    loadRelatedPosts(post) {
        const relatedContainer = document.getElementById('related-posts');
        if (!relatedContainer) return;

        const relatedPosts = this.storage.getPublishedPosts()
            .filter(p => 
                p.id !== post.id && 
                (p.category === post.category || 
                 p.tags?.some(tag => post.tags?.includes(tag)))
            )
            .slice(0, 3);

        if (relatedPosts.length > 0) {
            relatedContainer.innerHTML = `
                <h3>Related Posts</h3>
                <div class="related-grid">
                    ${relatedPosts.map(p => this.renderRelatedCard(p)).join('')}
                </div>
            `;
        }
    }

    // Update user stats
    updateUserStats(userPosts) {
        const stats = this.storage.getUserStats(this.currentUser?.id);
        
        document.getElementById('total-posts').textContent = stats.totalPosts;
        document.getElementById('published-posts').textContent = stats.publishedPosts;
        document.getElementById('draft-posts').textContent = stats.draftPosts;
        document.getElementById('total-views').textContent = stats.totalViews;
    }

    // Show delete confirmation
    deletePostPrompt(postId) {
        const modal = document.getElementById('delete-modal');
        const confirmBtn = document.getElementById('confirm-delete');
        const cancelBtn = document.getElementById('cancel-delete');
        
        if (!modal) return;
        
        modal.classList.add('active');
        
        confirmBtn.onclick = () => {
            const result = this.deletePost(postId);
            if (result.success) {
                this.showNotification(result.message, 'success');
                this.loadUserPosts();
            } else {
                this.showNotification(result.error, 'error');
            }
            modal.classList.remove('active');
        };
        
        cancelBtn.onclick = () => {
            modal.classList.remove('active');
        };
    }

    // Filter by category
    filterByCategory(category) {
        const posts = this.storage.getPostsByCategory(category);
        const postsGrid = document.getElementById('posts-grid');
        
        if (postsGrid) {
            if (posts.length === 0) {
                postsGrid.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-folder-open"></i>
                        <h3>No posts in ${category}</h3>
                        <p>Be the first to write about ${category.toLowerCase()}!</p>
                    </div>
                `;
            } else {
                postsGrid.innerHTML = posts.map(post => this.renderPostCard(post)).join('');
            }
            
            this.showNotification(`Showing posts in ${category}`, 'info');
        }
    }

    // Convert markdown to HTML (simplified)
    convertMarkdown(text) {
        return text
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^# (.*$)/gim, '<h1>$1</h1>')
            .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/gim, '<em>$1</em>')
            .replace(/!\[(.*?)\]\((.*?)\)/gim, '<img src="$2" alt="$1" class="markdown-image">')
            .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank">$1</a>')
            .replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>')
            .replace(/\n\n/gim, '</p><p>')
            .replace(/\n/gim, '<br>');
    }

    // Add event listeners to single post
    addPostEventListeners(post) {
        // Like button
        const likeBtn = document.getElementById('like-btn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => {
                if (!this.currentUser) {
                    this.showNotification('Please login to like posts', 'info');
                    return;
                }
                
                this.updatePost(post.id, {
                    likes: (post.likes || 0) + 1
                });
                
                likeBtn.innerHTML = `<i class="fas fa-heart"></i> Liked (${post.likes + 1})`;
                likeBtn.disabled = true;
                
                this.showNotification('Thanks for liking this post!', 'success');
            });
        }
        
        // Share button
        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                if (navigator.share) {
                    navigator.share({
                        title: post.title,
                        text: post.excerpt,
                        url: window.location.href
                    });
                } else {
                    navigator.clipboard.writeText(window.location.href);
                    this.showNotification('Link copied to clipboard!', 'success');
                }
            });
        }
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

// Initialize Blog Manager
const blogManager = new BlogManager();

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Sort posts
    const sortSelect = document.getElementById('sort-posts');
    if (sortSelect) {
        sortSelect.addEventListener('change', function(e) {
            blogManager.loadPosts(e.target.value);
        });
    }
    
    // Load more button
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
            this.disabled = true;
            
            // Simulate loading more posts
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-plus"></i> Load More Posts';
                this.disabled = false;
                blogManager.showNotification('No more posts to load', 'info');
            }, 1000);
        });
    }
});