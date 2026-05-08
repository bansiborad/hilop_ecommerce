import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from '../config/env';

let io: Server | null = null;

export function initSocket(server: HttpServer): Server {
  io = new Server(server, {
    path: '/socket.io',
    cors: {
      origin: env.CORS_ORIGINS,
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    socket.on('subscribe:orders', (userId: string) => {
      if (typeof userId === 'string') {
        socket.join(`order:${userId}`);
      }
    });
    socket.on('subscribe:inventory', () => {
      socket.join('inventory:global');
    });
  });

  return io;
}

export function getIo(): Server | null {
  return io;
}

export function emitOrderUpdate(userId: string, payload: unknown): void {
  io?.to(`order:${userId}`).emit('order:update', payload);
}

export function emitInventoryUpdate(payload: unknown): void {
  io?.to('inventory:global').emit('inventory:update', payload);
}
