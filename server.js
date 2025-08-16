// Simple realtime location server using Express + Socket.IO
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store of user locations (resets when server restarts)
// Map of socketId -> { name, lat, lng, lastSeen }
const users = new Map();

io.on('connection', (socket) => {
  // Send current users to the newly connected client
  socket.emit('bootstrap', Object.fromEntries(users));

  socket.on('hello', (payload) => {
    // payload: { name }
    const info = users.get(socket.id) || {};
    info.name = (payload?.name || '').toString().trim().slice(0, 30) || 'Anonymous';
    info.lastSeen = Date.now();
    users.set(socket.id, info);
    io.emit('user:update', { id: socket.id, ...info });
  });

  socket.on('position', (pos) => {
    // pos: { lat, lng, accuracy }
    const info = users.get(socket.id) || { name: 'Anonymous' };
    if (typeof pos?.lat === 'number' && typeof pos?.lng === 'number') {
      info.lat = pos.lat;
      info.lng = pos.lng;
      info.accuracy = typeof pos.accuracy === 'number' ? pos.accuracy : undefined;
      info.lastSeen = Date.now();
      users.set(socket.id, info);
      io.emit('user:update', { id: socket.id, ...info });
    }
  });

  socket.on('disconnect', () => {
    users.delete(socket.id);
    io.emit('user:remove', { id: socket.id });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
