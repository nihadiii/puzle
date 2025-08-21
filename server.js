// Quraşdırma: npm i express socket.io cors dotenv
// İcra: node server.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const httpServer = app.listen(PORT, () => {
  console.log(✅ Server is running: http://localhost:${PORT});
});

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const onlineUsers = new Map();

function broadcastOnlineUsers() {
  const list = Array.from(onlineUsers.values());
  io.emit('online:list', list);
}

io.on('connection', (socket) => {
  console.log('🔌 New connection:', socket.id);

  socket.on('user:join', (user) => {
    const safeUser = {
      id: user?.id || socket.id,
      firstName: user?.firstName || 'Qonaq',
      lastName: user?.lastName || '',
      avatar: user?.avatar || null,
      points: Number(user?.points || 0),
      socketId: socket.id
    };
    onlineUsers.set(socket.id, safeUser);
    io.emit('user:joined', safeUser);
    broadcastOnlineUsers();
  });

  socket.on('points:add', ({ userId, delta }) => {
    for (const [sid, u] of onlineUsers) {
      if (u.id === userId) {
        u.points = Math.max(0, (u.points || 0) + Number(delta || 0));
        onlineUsers.set(sid, u);
        io.emit('points:updated', { userId: u.id, points: u.points });
        break;
      }
    }
    broadcastOnlineUsers(); // Update online users list
  });

  socket.on('disconnect', () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      onlineUsers.delete(socket.id);
      io.emit('user:left', { userId: user.id, socketId: socket.id });
      broadcastOnlineUsers();
    }
    console.log('🔌 Disconnected:', socket.id);
  });
});
// ... in your updateUserPoints function
function updateUserPoints(earnedPoints) {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        user.points += earnedPoints;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        const users = JSON.parse(localStorage.getItem('users'));
        const updatedUsers = users.map(u => 
            u.id === user.id ? { ...u, points: user.points } : u
        );
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        updateRatingTable();
        
        // Bu sətri əlavə et!
        if (typeof notifyServerPoints === 'function') {
            notifyServerPoints(earnedPoints);
        }
    }
}// ... in your updateUserPoints function
function updateUserPoints(earnedPoints) {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        user.points += earnedPoints;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        const users = JSON.parse(localStorage.getItem('users'));
        const updatedUsers = users.map(u => 
            u.id === user.id ? { ...u, points: user.points } : u
        );
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        updateRatingTable();
        
        // Bu sətri əlavə et!
        if (typeof notifyServerPoints === 'function') {
            notifyServerPoints(earnedPoints);
        }
    }
}