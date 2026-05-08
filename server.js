const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Lưu trữ danh sách user: { socketId: username }
let users = {};

io.on('connection', (socket) => {
    // Khi user tham gia
    socket.on('join', (username) => {
        users[socket.id] = username;
        // Gửi danh sách user mới cho tất cả mọi người
        io.emit('user-list', users);
        console.log(`${username} đã kết nối`);
    });

    // Khi gửi tin nhắn riêng
    socket.on('private-message', ({ toId, message }) => {
        const senderName = users[socket.id];
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Gửi cho người nhận
        socket.to(toId).emit('receive-message', {
            fromId: socket.id,
            sender: senderName,
            message: message,
            time: time
        });
    });

    // Khi mất kết nối
    socket.on('disconnect', () => {
        const username = users[socket.id];
        delete users[socket.id];
        io.emit('user-list', users);
        console.log(`${username} đã thoát`);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});