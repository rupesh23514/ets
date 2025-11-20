import { io } from 'socket.io-client';

let socket;

export const initSocketConnection = () => {
  try {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    // Extract base URL without the /api path
    const baseUrl = API_URL.replace(/\/api$/, '');
    
    // Don't recreate socket if it already exists
    if (socket) return socket;
    
    socket = io(baseUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
  } catch (error) {
    console.error('Error initializing socket connection:', error);
    return null;
  }
};

export const getSocket = () => {
  if (!socket) {
    return initSocketConnection();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    console.log('Socket disconnected');
  }
};

export const joinEventRoom = (eventId) => {
  if (!eventId) return;
  
  const socket = getSocket();
  if (!socket) return;
  
  try {
    socket.emit('join_event', eventId);
    console.log(`Joined event room: ${eventId}`);
  } catch (error) {
    console.error(`Error joining event room ${eventId}:`, error);
  }
};

export const leaveEventRoom = (eventId) => {
  if (!eventId) return;
  
  const socket = getSocket();
  if (!socket) return;
  
  try {
    socket.emit('leave_event', eventId);
    console.log(`Left event room: ${eventId}`);
  } catch (error) {
    console.error(`Error leaving event room ${eventId}:`, error);
  }
};

export const listenForEventUpdates = (eventId, callback) => {
  const socket = getSocket();
  if (!socket) return;
  
  // First remove any existing listeners to avoid duplicates
  socket.off('event_updated');
  
  // Then add the new listener
  socket.on('event_updated', (data) => {
    if (callback && typeof callback === 'function') {
      callback(data.event);
    }
  });
};

export const stopListeningForEventUpdates = () => {
  if (!socket) return;
  socket.off('event_updated');
};