import { io } from 'socket.io-client';

// Connect to the backend socket server with fresh JWT auth
const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false,
  auth: (cb) => {
    cb({ token: localStorage.getItem('hb_token') });
  },
});

export default socket;
