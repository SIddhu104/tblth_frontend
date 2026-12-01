import { io } from 'socket.io-client';
import { API_BASE, getAccessToken } from './api.js';

export function connectLiveUpdates() {
  const token = getAccessToken();
  if (!token) return null;
  return io(API_BASE, {
    withCredentials: true,
    auth: callback => callback({ token: getAccessToken() || token }),
    reconnection: true,
    reconnectionAttempts: 8,
    timeout: 10000,
  });
}
