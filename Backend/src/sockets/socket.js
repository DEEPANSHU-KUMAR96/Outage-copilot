import { Server } from 'socket.io';
import { config } from '../config/config.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import { getUserFromToken, toPublicUser } from '../services/authService.js';
import { logger } from '../utils/logger.js';

const DASHBOARD_ROOM = 'dashboard';
const userRoom = (userId) => `user:${userId}`;
const getCookieToken = (cookieHeader = '') =>
  cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith('token='))
    ?.slice('token='.length);

let io = null;

// Use the same HttpOnly session cookie as the REST API; retain auth.token support for clients
// that explicitly provide a bearer token during the Socket.IO handshake.
const authenticate = async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token || getCookieToken(socket.handshake.headers.cookie);
    if (!token) return next(new Error('Authentication required'));

    socket.data.user = toPublicUser(await getUserFromToken(token));
    next();
  } catch {
    next(new Error('Authentication required'));
  }
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: config.CLIENT_URLS, credentials: true },
  });
  io.use(authenticate);

  io.on('connection', (socket) => {
    socket.join(DASHBOARD_ROOM);
    socket.join(userRoom(socket.data.user.id));
  });

  logger.info('Socket.io ready');
  return io;
};

// Tells every logged-in dashboard to reload services and incidents
export const broadcastStatusUpdate = () =>
  io?.to(DASHBOARD_ROOM).emit(SOCKET_EVENTS.STATUS_UPDATED);

// Tells one user that the state of one of their email jobs changed (no email content is sent)
export const notifyEmailJob = (userId, jobId) => {
  if (userId) io?.to(userRoom(userId)).emit(SOCKET_EVENTS.EMAIL_UPDATED, { jobId });
};