# Socket.IO Chat Setup

This document explains how to use the Socket.IO chat functionality in your NestJS application.

## Overview

The chat system includes:
- Real-time messaging with rooms
- User authentication via JWT
- Typing indicators
- Online user tracking
- Message persistence (in-memory for now)

## WebSocket Events

### Client to Server Events

#### `joinRoom`
Join a chat room.
```javascript
socket.emit('joinRoom', { roomId: 'room-123' });
```

#### `leaveRoom`
Leave a chat room.
```javascript
socket.emit('leaveRoom', { roomId: 'room-123' });
```

#### `sendMessage`
Send a message to a room.
```javascript
socket.emit('sendMessage', { 
  content: 'Hello world!', 
  roomId: 'room-123' 
});
```

#### `typing`
Send typing indicator.
```javascript
socket.emit('typing', { 
  roomId: 'room-123', 
  isTyping: true 
});
```

#### `getOnlineUsers`
Get list of online users in a room.
```javascript
socket.emit('getOnlineUsers', { roomId: 'room-123' });
```

### Server to Client Events

#### `roomJoined`
Confirmation when successfully joined a room.
```javascript
socket.on('roomJoined', (data) => {
  console.log(data.message); // "Joined room: room-123"
});
```

#### `userJoined`
Notification when another user joins the room.
```javascript
socket.on('userJoined', (data) => {
  console.log(`${data.username} joined the room`);
});
```

#### `userLeft`
Notification when a user leaves the room.
```javascript
socket.on('userLeft', (data) => {
  console.log(`${data.username} left the room`);
});
```

#### `newMessage`
New message received in the room.
```javascript
socket.on('newMessage', (message) => {
  console.log(`${message.senderName}: ${message.content}`);
});
```

#### `userTyping`
Typing indicator from another user.
```javascript
socket.on('userTyping', (data) => {
  console.log(`${data.username} is ${data.isTyping ? 'typing' : 'not typing'}`);
});
```

#### `onlineUsers`
List of online users in the room.
```javascript
socket.on('onlineUsers', (users) => {
  console.log('Online users:', users);
});
```

#### `userDisconnected`
Notification when a user disconnects.
```javascript
socket.on('userDisconnected', (data) => {
  console.log(`${data.username} disconnected`);
});
```

## Authentication

To connect to the WebSocket server, you need to provide a JWT token. You can do this in two ways:

### Method 1: In the handshake auth
```javascript
const socket = io('http://localhost:3001/chat', {
  auth: {
    token: 'your-jwt-token-here'
  }
});
```

### Method 2: In the headers
```javascript
const socket = io('http://localhost:3001/chat', {
  extraHeaders: {
    Authorization: 'Bearer your-jwt-token-here'
  }
});
```

## Client Example

Here's a complete example of how to use the chat functionality:

```javascript
import { io } from 'socket.io-client';

// Connect to the chat namespace
const socket = io('http://localhost:3001/chat', {
  auth: {
    token: 'your-jwt-token-here'
  }
});

// Listen for connection
socket.on('connect', () => {
  console.log('Connected to chat server');
  
  // Join a room
  socket.emit('joinRoom', { roomId: 'general' });
});

// Listen for room confirmation
socket.on('roomJoined', (data) => {
  console.log(data.message);
});

// Listen for new messages
socket.on('newMessage', (message) => {
  console.log(`${message.senderName}: ${message.content}`);
});

// Listen for user events
socket.on('userJoined', (data) => {
  console.log(`${data.username} joined the room`);
});

socket.on('userLeft', (data) => {
  console.log(`${data.username} left the room`);
});

// Send a message
function sendMessage(content) {
  socket.emit('sendMessage', {
    content,
    roomId: 'general'
  });
}

// Send typing indicator
function sendTypingIndicator(isTyping) {
  socket.emit('typing', {
    roomId: 'general',
    isTyping
  });
}

// Get online users
function getOnlineUsers() {
  socket.emit('getOnlineUsers', { roomId: 'general' });
}

// Listen for online users
socket.on('onlineUsers', (users) => {
  console.log('Online users:', users);
});
```

## Server Configuration

The WebSocket server is configured with:
- CORS enabled for all origins
- Credentials support
- Namespace: `/chat`
- JWT authentication required for all events

## Environment Variables

Make sure you have the following environment variable set:
- `JWT_SECRET`: Secret key for JWT token verification

## Running the Server

Start the server with:
```bash
npm run start:dev
```

The server will be available at:
- HTTP: `http://localhost:3001`
- WebSocket: `ws://localhost:3001/chat` 