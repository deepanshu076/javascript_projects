// server.js - Node.js/Express Server with WebSocket

const express = require('express');
const http = require('http');
const path = require('path');
const socketIo = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// In-memory storage (in production, use a database)
const users = new Map();
const messages = new Map();
const onlineUsers = new Set();

// Sample users for testing
const sampleUsers = [
    {
        id: 'user_001',
        username: 'john_doe',
        email: 'john@example.com',
        password: bcrypt.hashSync('password123', 10),
        profilePic: 'https://ui-avatars.com/api/?name=John+Doe&background=667eea&color=fff',
        status: 'online',
        lastSeen: new Date().toISOString(),
        isOnline: true
    },
    {
        id: 'user_002',
        username: 'jane_smith',
        email: 'jane@example.com',
        password: bcrypt.hashSync('password123', 10),
        profilePic: 'https://ui-avatars.com/api/?name=Jane+Smith&background=764ba2&color=fff',
        status: 'Hey there! I am using ChatApp',
        lastSeen: new Date().toISOString(),
        isOnline: true
    }
];

// Initialize sample users
sampleUsers.forEach(user => users.set(user.id, user));

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// API Routes

// Register new user
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, profilePic } = req.body;
        
        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        // Check if user already exists
        for (let user of users.values()) {
            if (user.username === username || user.email === email) {
                return res.status(400).json({ error: 'User already exists' });
            }
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const newUser = {
            id: `user_${Date.now()}`,
            username,
            email,
            password: hashedPassword,
            profilePic: profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=667eea&color=fff`,
            status: 'Hey there! I am using ChatApp',
            lastSeen: new Date().toISOString(),
            isOnline: true,
            createdAt: new Date().toISOString()
        };
        
        // Save user
        users.set(newUser.id, newUser);
        
        // Generate JWT token
        const token = jwt.sign(
            { id: newUser.id, username: newUser.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                profilePic: newUser.profilePic,
                status: newUser.status
            },
            token
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Login user
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find user by username or email
        let user;
        for (let u of users.values()) {
            if (u.username === username || u.email === username) {
                user = u;
                break;
            }
        }
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Update user status
        user.isOnline = true;
        user.lastSeen = new Date().toISOString();
        users.set(user.id, user);
        
        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profilePic: user.profilePic,
                status: user.status,
                isOnline: user.isOnline
            },
            token
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all users
app.get('/api/users', authenticateToken, (req, res) => {
    const usersList = Array.from(users.values()).map(user => ({
        id: user.id,
        username: user.username,
        profilePic: user.profilePic,
        status: user.status,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen
    }));
    
    res.json(usersList);
});

// WebSocket Connection
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // User joins
    socket.on('user-joined', (userData) => {
        const { userId, username } = userData;
        
        // Store socket ID with user ID
        socket.userId = userId;
        socket.username = username;
        
        // Add to online users
        onlineUsers.add(userId);
        
        // Update user status
        if (users.has(userId)) {
            const user = users.get(userId);
            user.isOnline = true;
            user.lastSeen = new Date().toISOString();
            users.set(userId, user);
        }
        
        // Broadcast user online status
        socket.broadcast.emit('user-online', {
            userId,
            username,
            timestamp: new Date().toISOString()
        });
        
        // Send online users list
        io.emit('online-users', Array.from(onlineUsers));
        
        console.log(`${username} joined the chat`);
    });
    
    // Send message
    socket.on('send-message', (messageData) => {
        const { senderId, senderName, content, chatId, timestamp } = messageData;
        
        // Create message object
        const message = {
            id: `msg_${Date.now()}`,
            senderId,
            senderName,
            content,
            chatId,
            timestamp,
            status: 'sent'
        };
        
        // Store message
        if (!messages.has(chatId)) {
            messages.set(chatId, []);
        }
        messages.get(chatId).push(message);
        
        // Broadcast message to all connected clients
        io.emit('receive-message', message);
        
        // Update message status to delivered
        setTimeout(() => {
            message.status = 'delivered';
            io.emit('message-status', {
                messageId: message.id,
                status: 'delivered'
            });
        }, 100);
        
        console.log(`Message from ${senderName}: ${content}`);
    });
    
    // Typing indicator
    socket.on('typing', (data) => {
        const { chatId, username, isTyping } = data;
        
        // Broadcast typing status to other users in the same chat
        socket.broadcast.emit('user-typing', {
            chatId,
            username,
            isTyping
        });
    });
    
    // Message read receipt
    socket.on('message-read', (data) => {
        const { messageId, userId } = data;
        
        // Update message status to read
        io.emit('message-status', {
            messageId,
            status: 'read'
        });
    });
    
    // User status update
    socket.on('update-status', (data) => {
        const { userId, status } = data;
        
        // Update user status
        if (users.has(userId)) {
            const user = users.get(userId);
            user.status = status;
            users.set(userId, user);
            
            // Broadcast status update
            io.emit('user-status-updated', {
                userId,
                status
            });
        }
    });
    
    // Create group
    socket.on('create-group', (groupData) => {
        const { name, description, creatorId, members } = groupData;
        
        const group = {
            id: `group_${Date.now()}`,
            name,
            description,
            creatorId,
            members,
            createdAt: new Date().toISOString()
        };
        
        // Store group (in production, save to database)
        // groups.set(group.id, group);
        
        // Notify group members
        members.forEach(memberId => {
            io.emit('group-created', group);
        });
    });
    
    // Disconnect
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        
        if (socket.userId) {
            // Remove from online users
            onlineUsers.delete(socket.userId);
            
            // Update user status
            if (users.has(socket.userId)) {
                const user = users.get(socket.userId);
                user.isOnline = false;
                user.lastSeen = new Date().toISOString();
                users.set(socket.userId, user);
            }
            
            // Broadcast user offline status
            socket.broadcast.emit('user-offline', {
                userId: socket.userId,
                username: socket.username,
                timestamp: new Date().toISOString()
            });
            
            // Update online users list
            io.emit('online-users', Array.from(onlineUsers));
        }
    });
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/chat', (req, res) => {
    res.sendFile(path.join(__dirname, 'chat.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`WebSocket server ready`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});