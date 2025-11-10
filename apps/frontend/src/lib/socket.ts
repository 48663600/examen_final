import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const connectSocket = (token?: string) => {
  const baseUrl = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:3000';
  socket = io(`${baseUrl}/reservations`, {
    auth: token ? { token: `Bearer ${token}` } : undefined,
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
