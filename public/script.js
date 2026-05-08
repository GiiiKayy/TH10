const socket = io();
let currentReceiverId = null;
let myName = "";

function joinChat() {
    const input = document.getElementById('username');
    myName = input.value.trim();
    if (myName) {
        socket.emit('join', myName);
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('chat-screen').style.display = 'flex';
    }
}

socket.on('user-list', (users) => {
    const list = document.getElementById('user-list');
    list.innerHTML = '';
    for (const [id, name] of Object.entries(users)) {
        if (id !== socket.id) {
            const li = document.createElement('li');
            li.textContent = name;
            li.onclick = () => selectUser(id, name, li);
            list.appendChild(li);
        }
    }
});

function selectUser(id, name, element) {
    currentReceiverId = id;
    document.getElementById('chat-with-name').textContent = `Đang chat với: ${name}`;
    
    // Đổi màu li được chọn
    document.querySelectorAll('#user-list li').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
}

function sendMessage() {
    const input = document.getElementById('msg-input');
    const message = input.value.trim();
    
    if (message && currentReceiverId) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        socket.emit('private-message', { toId: currentReceiverId, message });
        
        appendMessage('sent', `Bạn: ${message}`, time);
        input.value = '';
    } else if (!currentReceiverId) {
        alert("Vui lòng chọn một người từ danh sách để chat!");
    }
}

socket.on('receive-message', ({ sender, message, time }) => {
    appendMessage('received', `${sender}: ${message}`, time);
});

function appendMessage(type, text, time) {
    const container = document.getElementById('messages');
    const div = document.createElement('div');
    div.className = `msg ${type}`;
    div.innerHTML = `${text} <span class="time">${time}</span>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}