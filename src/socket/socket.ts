import { io, type Socket } from 'socket.io-client';
import { SERVER_URL } from '@/config/env';

let socket: Socket | null = null;

export function connectSocket(token: string): Socket {
  if (socket?.connected || socket?.active) return socket;
  socket = io(SERVER_URL, {
    transports: ['websocket', 'polling'],
    auth: { token },
    reconnection: true,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 15000,
  });
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}
