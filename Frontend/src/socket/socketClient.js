import { io } from 'socket.io-client';

// Empty in development (the Vite proxy handles it). Set it when the API is on another domain.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

let socket = null;

export const connectSocket = (token) => {
  socket?.disconnect();
  socket = io(SOCKET_URL, {
    withCredentials: true,
    ...(token ? { auth: { token } } : {}),
  });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
