// Chat Application - Real-time Communication

// WebSocket Configuration
const SOCKET_URL = 'http://localhost:3000';
// const SOCKET_URL = 'https://your-domain.com';
let socket = null;

// DOM Elements
const elements = {
    // User Info
    userAvatar: document.getElementById('avatar-img'),
    usernameDisplay: document.getElementById('username-display'),
    userEmail: document.getElementById('user-email'),
    userStatus: document.getElementById('user-status'),
    
    // Contacts
    contactsList: document.getElementById('contacts-list'),
    searchContacts: document.getElementById('search-contacts'),
    clearSearch: document.getElementById('clear-search'),
    onlineCount: document.getElementById('online-count'),
    
    // Chat Area
    messagesContainer: document.getElementById('messages-container'),
    messageInput: document.getElementById('message-input'),
    sendBtn: document.getElementById('send-btn'),
    charCount: document.getElementById('char-count'),
    typingIndicator: document.getElementById('typing-indicator'),
    typingText: document.getElementById('typing-text'),
    
    // Chat Header
    chatTitle: document.getElementById('chat-title'),
    chatStatusText: document.getElementById('chat-status-text'),
    chatIcon: document.getElementById('chat-icon'),
    chatAvatarImg: document.getElementById('chat-avatar-img'),
    chatStatus: document.getElementById('chat-status'),
    
    // Right Sidebar
    membersList: document.getElementById('members-list'),
    
    // Modals & Buttons
    logoutBtn: document.getElementById('logout-btn'),
    createGroupBtn: document.getElementById('create-group-btn'),
    createGroupModal: document.getElementById('create-group-modal'),
    cancelGroup: document.getElementById('cancel-group'),
    createGroup: document.getElementById('create-group'),
    emojiBtn: document.getElementById('emoji-btn'),
    emojiPicker: document.getElementById('emoji-picker'),
    emojiGrid: document.getElementById('emoji-grid'),
    emojiCategories: document.querySelectorAll('.emoji-category')
};

// Application State
const state = {
    currentUser: null,
    currentChat: {
        id: 'general',
        name: 'General Chat',
        type: 'group',
        members: [],
        onlineCount: 0
    },
    contacts: [],
    messages: new Map(),
    typingUsers: new Set(),
    isTyping: false,
    typingTimeout: null
};

// ============================================
// 1. INITIALIZATION & AUTHENTICATION
// ============================================

// Check authentication
function checkAuth() {
    const userData = localStorage.getItem('current_user');
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }
    
    state.currentUser = JSON.parse(userData);
    loadUserData();
}

// Load user data
function loadUserData() {
    if (!state.currentUser) return;
    
    // Set user info
    elements.userAvatar.src = state.currentUser.profilePic;
    elements.usernameDisplay.textContent = state.currentUser.username;
    elements.userEmail.textContent = state.currentUser.email || 'No email provided';
    elements.userStatus.className = 'status online';
    
    // Update page title
    document.title = `ChatApp - ${state.currentUser.username}`;
}

// Initialize WebSocket connection
function initWebSocket() {
    socket = io(SOCKET_URL);
    
    // Connection established
    socket.on('connect', () => {
        console.log('Connected to WebSocket server');
        
        // Join chat
        socket.emit('user-joined', {
            userId: state.currentUser.id,
            username: state.currentUser.username
        });
        
        // Load contacts
        loadContacts();
        
        // Load messages for current chat
        loadMessages(state.currentChat.id);
    });
    
    // WebSocket event handlers
    socket.on('receive-message', handleNewMessage);
    socket.on('user-online', handleUserOnline);
    socket.on('user-offline', handleUserOffline);
    socket.on('online-users', handleOnlineUsers);
    socket.on('user-typing', handleUserTyping);
    socket.on('message-status', handleMessageStatus);
    socket.on('user-status-updated', handleStatusUpdate);
    socket.on('group-created', handleGroupCreated);
    
    // Connection error
    socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        showNotification('Connection error. Trying to reconnect...', 'error');
    });
    
    // Disconnect
    socket.on('disconnect', () => {
        console.log('Disconnected from WebSocket server');
        showNotification('Disconnected from server', 'error');
    });
}

// ============================================
// 2. CONTACTS & USERS MANAGEMENT
// ============================================

// Load contacts from server/API
async function loadContacts() {
    try {
        // In a real app, fetch from API
        // const response = await fetch('/api/users');
        // state.contacts = await response.json();
        
        // For demo, create mock contacts
        state.contacts = [
            {
                id: 'user_001',
                username: 'John Doe',
                profilePic: 'https://ui-avatars.com/api/?name=John+Doe&background=667eea&color=fff',
                status: 'Online',
                isOnline: true,
                lastMessage: 'Hey, how are you?',
                lastMessageTime: '10:30 AM',
                unread: 2
            },
            {
                id: 'user_002',
                username: 'Jane Smith',
                profilePic: 'https://ui-avatars.com/api/?name=Jane+Smith&background=764ba2&color=fff',
                status: 'At work',
                isOnline: true,
                lastMessage: 'Meeting at 3 PM',
                lastMessageTime: '09:15 AM',
                unread: 0
            },
            {
                id: 'user_003',
                username: 'Mike Johnson',
                profilePic: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=28a745&color=fff',
                status: 'Away',
                isOnline: false,
                lastMessage: 'Thanks for your help!',
                lastMessageTime: 'Yesterday',
                unread: 1
            },
            {
                id: 'user_004',
                username: 'Sarah Wilson',
                profilePic: 'https://ui-avatars.com/api/?name=Sarah+Wilson&background=dc3545&color=fff',
                status: 'Offline',
                isOnline: false,
                lastMessage: 'See you tomorrow',
                lastMessageTime: '2 days ago',
                unread: 0
            }
        ];
        
        renderContacts();
        
    } catch (error) {
        console.error('Error loading contacts:', error);
        showNotification('Failed to load contacts', 'error');
    }
}

// Render contacts list
function renderContacts(filter = '') {
    elements.contactsList.innerHTML = '';
    
    // Always show General Chat first
    const generalChat = document.createElement('div');
    generalChat.className = `contact-item ${state.currentChat.id === 'general' ? 'active' : ''}`;
    generalChat.dataset.id = 'general';
    generalChat.innerHTML = `
        <div class="contact-avatar">
            <i class="fas fa-hashtag"></i>
        </div>
        <div class="contact-info">
            <h5>General Chat</h5>
            <p class="last-message">Welcome to the general chat!</p>
        </div>
        <div class="contact-meta">
            <span class="time">Now</span>
            <span class="unread hidden">0</span>
        </div>
    `;
    generalChat.addEventListener('click', () => switchChat('general', 'General Chat', 'group'));
    elements.contactsList.appendChild(generalChat);
    
    // Filter contacts
    const filteredContacts = state.contacts.filter(contact =>
        contact.username.toLowerCase().includes(filter.toLowerCase()) ||
        contact.status.toLowerCase().includes(filter.toLowerCase())
    );
    
    // Render filtered contacts
    filteredContacts.forEach(contact => {
        const contactEl = document.createElement('div');
        contactEl.className = `contact-item ${state.currentChat.id === contact.id ? 'active' : ''}`;
        contactEl.dataset.id = contact.id;
        
        const statusClass = contact.isOnline ? 'online' : 'offline';
        
        contactEl.innerHTML = `
            <div class="contact-avatar">
                <img src="${contact.profilePic}" alt="${contact.username}">
                <span class="status ${statusClass}"></span>
            </div>
            <div class="contact-info">
                <h5>${contact.username}</h5>
                <p class="last-message">${contact.lastMessage}</p>
            </div>
            <div class="contact-meta">
                <span class="time">${contact.lastMessageTime}</span>
                ${contact.unread > 0 ? 
                    `<span class="unread">${contact.unread}</span>` : 
                    `<span class="unread hidden">0</span>`
                }
            </div>
        `;
        
        contactEl.addEventListener('click', () => 
            switchChat(contact.id, contact.username, 'private', contact)
        );
        
        elements.contactsList.appendChild(contactEl);
    });
    
    // Update online count
    const onlineCount = state.contacts.filter(c => c.isOnline).length;
    elements.onlineCount.textContent = onlineCount;
}

// ============================================
// 3. MESSAGING FUNCTIONALITY
// ============================================

// Load messages for a chat
function loadMessages(chatId) {
    // Clear current messages
    elements.messagesContainer.innerHTML = '';
    
    // Add date separator
    const dateSeparator = document.createElement('div');
    dateSeparator.className = 'date-separator';
    dateSeparator.innerHTML = '<span>Today</span>';
    elements.messagesContainer.appendChild(dateSeparator);
    
    // Add welcome message for new chats
    if (!state.messages.has(chatId) || state.messages.get(chatId).length === 0) {
        const welcomeMsg = document.createElement('div');
        welcomeMsg.className = 'message welcome';
        welcomeMsg.innerHTML = `
            <div class="message-content">
                <p>Welcome to the chat! Start a conversation by typing a message below.</p>
            </div>
            <div class="message-time">Now</div>
        `;
        elements.messagesContainer.appendChild(welcomeMsg);
    }
    
    // Load existing messages
    if (state.messages.has(chatId)) {
        const messages = state.messages.get(chatId);
        messages.forEach(msg => addMessageToUI(msg, false));
    }
    
    // Scroll to bottom
    scrollToBottom();
}

// Add message to UI
function addMessageToUI(message, isNew = true) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${message.senderId === state.currentUser.id ? 'sent' : 'received'}`;
    messageEl.dataset.id = message.id;
    
    // Format time
    const time = new Date(message.timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageEl.innerHTML = `
        <div class="message-content">
            <p>${escapeHtml(message.content)}</p>
        </div>
        <div class="message-time">
            ${time}
            ${message.senderId === state.currentUser.id ? 
                `<span class="message-status">
                    <i class="fas fa-check${message.status === 'read' ? '-double' : ''}"></i>
                </span>` : 
                ''
            }
        </div>
    `;
    
    if (isNew) {
        elements.messagesContainer.appendChild(messageEl);
        scrollToBottom();
    } else {
        elements.messagesContainer.insertBefore(messageEl, elements.messagesContainer.lastElementChild);
    }
}

// Handle new message from WebSocket
function handleNewMessage(message) {
    // Check if message belongs to current chat
    if (message.chatId === state.currentChat.id) {
        // Add to UI
        addMessageToUI(message);
        
        // Update contact's last message
        updateContactLastMessage(message.senderId, message.content, message.timestamp);
    }
    
    // Store message
    if (!state.messages.has(message.chatId)) {
        state.messages.set(message.chatId, []);
    }
    state.messages.get(message.chatId).push(message);
    
    // Update unread count if not in current chat
    if (message.chatId !== state.currentChat.id) {
        incrementUnreadCount(message.chatId);
    }
}

// Send message
function sendMessage() {
    const content = elements.messageInput.value.trim();
    if (!content || !socket) return;
    
    // Create message object
    const message = {
        id: `msg_${Date.now()}`,
        senderId: state.currentUser.id,
        senderName: state.currentUser.username,
        content: content,
        chatId: state.currentChat.id,
        timestamp: new Date().toISOString(),
        status: 'sent'
    };
    
    // Send via WebSocket
    socket.emit('send-message', message);
    
    // Clear input
    elements.messageInput.value = '';
    elements.charCount.textContent = '0/1000';
    elements.messageInput.style.height = 'auto';
    
    // Stop typing indicator
    stopTyping();
}

// ============================================
// 4. TYPING INDICATORS
// ============================================

// Handle typing events
function handleTyping() {
    if (!socket || !state.isTyping) {
        socket.emit('typing', {
            chatId: state.currentChat.id,
            username: state.currentUser.username,
            isTyping: true
        });
        state.isTyping = true;
    }
    
    // Clear previous timeout
    clearTimeout(state.typingTimeout);
    
    // Set new timeout to stop typing indicator
    state.typingTimeout = setTimeout(() => {
        if (state.isTyping) {
            socket.emit('typing', {
                chatId: state.currentChat.id,
                username: state.currentUser.username,
                isTyping: false
            });
            state.isTyping = false;
        }
    }, 1000);
}

// Stop typing indicator
function stopTyping() {
    if (socket && state.isTyping) {
        socket.emit('typing', {
            chatId: state.currentChat.id,
            username: state.currentUser.username,
            isTyping: false
        });
        state.isTyping = false;
    }
    clearTimeout(state.typingTimeout);
}

// Handle user typing from WebSocket
function handleUserTyping(data) {
    if (data.chatId !== state.currentChat.id) return;
    
    if (data.isTyping) {
        state.typingUsers.add(data.username);
    } else {
        state.typingUsers.delete(data.username);
    }
    
    updateTypingIndicator();
}

// Update typing indicator UI
function updateTypingIndicator() {
    if (state.typingUsers.size > 0) {
        const users = Array.from(state.typingUsers);
        let text = '';
        
        if (users.length === 1) {
            text = `${users[0]} is typing...`;
        } else if (users.length === 2) {
            text = `${users[0]} and ${users[1]} are typing...`;
        } else {
            text = `${users[0]} and ${users.length - 1} others are typing...`;
        }
        
        elements.typingText.textContent = text;
        elements.typingIndicator.style.display = 'block';
    } else {
        elements.typingIndicator.style.display = 'none';
    }
}

// ============================================
// 5. USER STATUS & ONLINE MANAGEMENT
// ============================================

// Handle user online
function handleUserOnline(data) {
    const contact = state.contacts.find(c => c.id === data.userId);
    if (contact) {
        contact.isOnline = true;
        contact.lastSeen = data.timestamp;
        renderContacts();
    }
}

// Handle user offline
function handleUserOffline(data) {
    const contact = state.contacts.find(c => c.id === data.userId);
    if (contact) {
        contact.isOnline = false;
        contact.lastSeen = data.timestamp;
        renderContacts();
    }
}

// Handle online users list
function handleOnlineUsers(onlineUsers) {
    // Update contact online status
    state.contacts.forEach(contact => {
        contact.isOnline = onlineUsers.includes(contact.id);
    });
    
    // Update current chat online count if it's a private chat
    if (state.currentChat.type === 'private') {
        const contact = state.contacts.find(c => c.id === state.currentChat.id);
        if (contact) {
            state.currentChat.onlineCount = contact.isOnline ? 1 : 0;
            updateChatHeader();
        }
    }
    
    renderContacts();
}

// Handle status update
function handleStatusUpdate(data) {
    const contact = state.contacts.find(c => c.id === data.userId);
    if (contact) {
        contact.status = data.status;
        renderContacts();
    }
}

// Handle message status update
function handleMessageStatus(data) {
    const messageEl = document.querySelector(`[data-id="${data.messageId}"]`);
    if (messageEl) {
        const statusIcon = messageEl.querySelector('.message-status i');
        if (statusIcon) {
            statusIcon.className = data.status === 'read' ? 'fas fa-check-double' : 'fas fa-check';
        }
    }
}

// Handle group created
function handleGroupCreated(group) {
    // Add group to contacts
    state.contacts.push({
        id: group.id,
        name: group.name,
        type: 'group',
        description: group.description,
        members: group.members,
        isOnline: true,
        lastMessage: 'Group created',
        lastMessageTime: 'Now'
    });
    
    renderContacts();
    showNotification(`Group "${group.name}" created`, 'success');
}

// ============================================
// 6. CHAT MANAGEMENT
// ============================================

// Switch to different chat
function switchChat(chatId, chatName, type, contact = null) {
    state.currentChat = {
        id: chatId,
        name: chatName,
        type: type,
        members: type === 'private' ? [state.currentUser.id, chatId] : [],
        onlineCount: contact?.isOnline ? 1 : 0
    };
    
    // Update UI
    updateChatHeader();
    renderContacts();
    loadMessages(chatId);
    
    // Mark messages as read
    markMessagesAsRead(chatId);
    
    // Clear typing users
    state.typingUsers.clear();
    updateTypingIndicator();
}

// Update chat header
function updateChatHeader() {
    elements.chatTitle.textContent = state.currentChat.name;
    
    if (state.currentChat.type === 'group') {
        elements.chatIcon.style.display = 'block';
        elements.chatAvatarImg.style.display = 'none';
        elements.chatStatusText.textContent = `${state.currentChat.onlineCount} online • ${state.contacts.length} members`;
    } else {
        elements.chatIcon.style.display = 'none';
        elements.chatAvatarImg.style.display = 'block';
        
        const contact = state.contacts.find(c => c.id === state.currentChat.id);
        if (contact) {
            elements.chatAvatarImg.src = contact.profilePic;
            elements.chatStatus.className = `status ${contact.isOnline ? 'online' : 'offline'}`;
            elements.chatStatusText.textContent = contact.isOnline ? 'Online' : `Last seen ${formatTime(contact.lastSeen)}`;
        }
    }
}

// Mark messages as read
function markMessagesAsRead(chatId) {
    if (socket && state.messages.has(chatId)) {
        const messages = state.messages.get(chatId);
        messages.forEach(msg => {
            if (msg.senderId !== state.currentUser.id && msg.status !== 'read') {
                socket.emit('message-read', {
                    messageId: msg.id,
                    userId: state.currentUser.id
                });
                msg.status = 'read';
            }
        });
    }
}

// Update contact's last message
function updateContactLastMessage(contactId, message, timestamp) {
    const contact = state.contacts.find(c => c.id === contactId);
    if (contact) {
        contact.lastMessage = message.length > 30 ? message.substring(0, 30) + '...' : message;
        contact.lastMessageTime = new Date(timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        if (contactId !== state.currentChat.id) {
            contact.unread = (contact.unread || 0) + 1;
        }
    }
}

// Increment unread count
function incrementUnreadCount(chatId) {
    const contact = state.contacts.find(c => c.id === chatId);
    if (contact) {
        contact.unread = (contact.unread || 0) + 1;
        renderContacts();
    }
}

// ============================================
// 7. UI HELPERS & UTILITIES
// ============================================

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('chat-notification');
    const notificationText = document.getElementById('chat-notification-text');
    
    notificationText.textContent = message;
    
    // Set color based on type
    if (type === 'success') {
        notification.style.background = '#28a745';
    } else if (type === 'error') {
        notification.style.background = '#dc3545';
    } else {
        notification.style.background = '#333';
    }
    
    notification.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Scroll to bottom of messages
function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

// Format time
function formatTime(timestamp) {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// 8. EVENT LISTENERS
// ============================================

// Message input events
elements.messageInput.addEventListener('input', function() {
    // Update character count
    const length = this.value.length;
    elements.charCount.textContent = `${length}/1000`;
    
    // Auto-resize textarea
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 150) + 'px';
    
    // Handle typing indicator
    if (length > 0) {
        handleTyping();
    } else {
        stopTyping();
    }
});

elements.messageInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

elements.sendBtn.addEventListener('click', sendMessage);

// Search contacts
elements.searchContacts.addEventListener('input', function() {
    renderContacts(this.value);
});

elements.clearSearch.addEventListener('click', function() {
    elements.searchContacts.value = '';
    renderContacts('');
});

// Logout
elements.logoutBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        // Send offline status
        if (socket) {
            socket.emit('user-offline', {
                userId: state.currentUser.id,
                username: state.currentUser.username
            });
            socket.disconnect();
        }
        
        // Clear user data
        localStorage.removeItem('current_user');
        
        // Redirect to login
        window.location.href = 'index.html';
    }
});

// Emoji picker
elements.emojiBtn.addEventListener('click', function() {
    elements.emojiPicker.style.display = elements.emojiPicker.style.display === 'block' ? 'none' : 'block';
});

// Load emojis
elements.emojiCategories.forEach(category => {
    category.addEventListener('click', function() {
        elements.emojiCategories.forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        loadEmojis(this.dataset.category);
    });
});

// Close emoji picker when clicking outside
document.addEventListener('click', function(e) {
    if (!elements.emojiPicker.contains(e.target) && e.target !== elements.emojiBtn) {
        elements.emojiPicker.style.display = 'none';
    }
});

// Load emojis for category
function loadEmojis(category) {
    // Emoji data by category
    const emojis = {
        smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥸', '🤩', '🥳'],
        people: ['👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
        animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄'],
        food: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠']
    };
    
    elements.emojiGrid.innerHTML = '';
    const categoryEmojis = emojis[category] || emojis.smileys;
    
    categoryEmojis.forEach(emoji => {
        const span = document.createElement('span');
        span.textContent = emoji;
        span.addEventListener('click', () => {
            elements.messageInput.value += emoji;
            elements.messageInput.focus();
            handleTyping();
        });
        elements.emojiGrid.appendChild(span);
    });
}

// Create group
elements.createGroupBtn.addEventListener('click', () => {
    elements.createGroupModal.style.display = 'flex';
});

elements.cancelGroup.addEventListener('click', () => {
    elements.createGroupModal.style.display = 'none';
});

elements.createGroup.addEventListener('click', () => {
    const groupName = document.getElementById('group-name').value;
    const description = document.getElementById('group-description').value;
    
    if (!groupName.trim()) {
        showNotification('Group name is required', 'error');
        return;
    }
    
    // Get selected members
    const selectedMembers = Array.from(document.querySelectorAll('.member-checkbox:checked'))
        .map(cb => cb.value);
    
    // Create group
    const groupData = {
        name: groupName,
        description: description,
        creatorId: state.currentUser.id,
        members: [state.currentUser.id, ...selectedMembers]
    };
    
    if (socket) {
        socket.emit('create-group', groupData);
    }
    
    // Close modal
    elements.createGroupModal.style.display = 'none';
    
    // Clear form
    document.getElementById('group-name').value = '';
    document.getElementById('group-description').value = '';
    
    showNotification('Creating group...', 'info');
});

// ============================================
// 9. INITIALIZATION
// ============================================

// Initialize the application
function init() {
    // Check authentication
    checkAuth();
    
    // Initialize WebSocket
    initWebSocket();
    
    // Load emojis
    loadEmojis('smileys');
    
    // Set up initial chat
    updateChatHeader();
    
    // Focus message input
    elements.messageInput.focus();
}

// Start when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Handle page visibility change
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'visible' && socket) {
        // Send user online status when tab becomes visible
        socket.emit('user-joined', {
            userId: state.currentUser.id,
            username: state.currentUser.username
        });
    }
});

// Handle beforeunload
window.addEventListener('beforeunload', function() {
    if (socket) {
        socket.emit('user-offline', {
            userId: state.currentUser.id,
            username: state.currentUser.username
        });
    }
});