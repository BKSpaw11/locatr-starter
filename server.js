// Minimal server (static files + socket.io)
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

// Serve the /public folder
app.use(express.static(path.join(__dirname, 'public')));

// Basic socket handler (no chat yet)
io.on('connection', (socket) => {
  socket.emit('hello', 'connected');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
