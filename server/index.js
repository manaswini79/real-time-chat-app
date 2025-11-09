const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 8000;

// In-memory storage
// rooms -> { users: { socketId: {username} }, messages: [ {username, text, time} ] }
const rooms = {
  'General': { users: {}, messages: [] }
};

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('join_room', ({ username, room }) => {
    if (!username || !room) return;
    socket.join(room);

    // ensure room exists
    if (!rooms[room]) rooms[room] = { users: {}, messages: [] };

    rooms[room].users[socket.id] = { username };

    // send existing messages to the newly joined user
    socket.emit('room_history', rooms[room].messages);

    // notify room
    io.to(room).emit('user_list', Object.values(rooms[room].users).map(u => u.username));
    socket.to(room).emit('message', {
      username: 'System',
      text: `${username} joined the room.`,
      time: new Date().toISOString()
    });
  });

  socket.on('send_message', ({ room, text, username }) => {
    if (!room || !text) return;
    const msg = { username, text, time: new Date().toISOString() };
    if (!rooms[room]) rooms[room] = { users: {}, messages: [] };
    rooms[room].messages.push(msg);

    io.to(room).emit('message', msg);
  });

  socket.on('typing', ({ room, username, typing }) => {
    socket.to(room).emit('typing', { username, typing });
  });

  socket.on('leave_room', ({ room, username }) => {
    socket.leave(room);
    if (rooms[room] && rooms[room].users[socket.id]) {
      delete rooms[room].users[socket.id];
      io.to(room).emit('user_list', Object.values(rooms[room].users).map(u => u.username));
      io.to(room).emit('message', { username: 'System', text: `${username} left the room.`, time: new Date().toISOString() });
    }
  });

  socket.on('disconnect', () => {
    // remove user from any rooms
    for (const room of Object.keys(rooms)) {
      if (rooms[room].users[socket.id]) {
        const username = rooms[room].users[socket.id].username;
        delete rooms[room].users[socket.id];
        io.to(room).emit('user_list', Object.values(rooms[room].users).map(u => u.username));
        io.to(room).emit('message', { username: 'System', text: `${username} disconnected.`, time: new Date().toISOString() });
      }
    }
    console.log('socket disconnected', socket.id);
  });
});

app.get('/', (req, res) => {
  res.send('Real-time chat server is running');
});

server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));