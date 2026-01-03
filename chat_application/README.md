# 💬 Real-Time Chat Application

A fully-featured real-time chat application built with vanilla JavaScript, Node.js, and WebSockets. Features user authentication, live messaging, typing indicators, online status, and group chats.

## ✨ Features

### 🔐 **Authentication & Security**
- User registration with validation
- Secure login with JWT tokens
- Password encryption with bcrypt
- Remember me functionality
- Session management

### 💬 **Real-Time Messaging**
- Instant message delivery via WebSockets
- Typing indicators
- Message read receipts
- Online/offline status
- Message history

### 👥 **User Management**
- User profiles with avatars
- Online status tracking
- Last seen timestamps
- Contact list with search

### 🏷️ **Chat Features**
- Private 1-on-1 chats
- Group chats
- Message history
- File/media sharing (UI ready)
- Emoji support

### 🎨 **Modern UI/UX**
- Responsive design (mobile, tablet, desktop)
- Clean, intuitive interface
- Real-time notifications
- Smooth animations
- Dark/light theme ready

## 🏗️ **Architecture**
Frontend (Browser)
├── HTML/CSS - UI Components
├── Vanilla JavaScript - Client Logic
├── Socket.io Client - WebSocket Communication
└── Local Storage - User Sessions

text
Backend (Node.js)
├── Express.js - HTTP Server
├── Socket.io - WebSocket Server
├── JWT - Authentication
├── bcrypt - Password Hashing
└── In-memory Storage (DB ready)

text

## 🚀 **Quick Start**

### Prerequisites
- Node.js 14+ & npm
- Modern web browser