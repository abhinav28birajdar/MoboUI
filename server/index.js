const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const ContainerManager = require('./ContainerManager');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('start_session', async ({ framework }) => {
    try {
      const result = await ContainerManager.startSession(socket.id, framework);
      socket.emit('session_started', result);
    } catch (err) {
      console.error(err);
      socket.emit('error', { message: 'Failed to start session', details: err.message });
    }
  });

  socket.on('update_file', async ({ filePath, content }) => {
    try {
      await ContainerManager.updateFile(socket.id, filePath, content);
      socket.emit('file_updated', { filePath });
    } catch (err) {
      console.error(err);
      socket.emit('error', { message: `Failed to update file ${filePath}` });
    }
  });

  socket.on('disconnect', async () => {
    console.log(`Client disconnected: ${socket.id}`);
    await ContainerManager.stopSession(socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`MoboUI Emulator Backend running on port ${PORT}`);
});
