import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let io = null;

export function initSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    logger.info('Socket connected', { socketId: socket.id });

    socket.on('community:join', (room = 'global') => {
      socket.join(`community:${room}`);
    });

    socket.on('community:typing', (payload = {}) => {
      socket.broadcast.emit('community:typing', {
        userId: payload.userId || null,
        room: payload.room || 'global',
        typing: Boolean(payload.typing)
      });
    });

    socket.on('disconnect', () => {
      logger.info('Socket disconnected', { socketId: socket.id });
    });
  });

  return io;
}

export function getSocketServer() {
  return io;
}
