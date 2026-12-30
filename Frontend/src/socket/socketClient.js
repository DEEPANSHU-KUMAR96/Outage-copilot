import { io } from 'socket.io-client';
import { API_ORIGIN } from '../config/env';

let socket = null;

export const connectSocket = (token) => {
  socket?.disconnect();
  const socketOrigin = import.meta.env.VITE_SOCKET_URL || API_ORIGIN || undefined;
  socket = io(socketOrigin, {
    withCredentials: true,
    ...(token ? { auth: { token } } : {}),
  });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};