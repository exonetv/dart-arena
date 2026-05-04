import { io, Socket } from 'socket.io-client';

let socket: Socket | undefined;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || '', {
      autoConnect: true,
      transports: ['websocket', 'polling'], // fallback strategy
    });
  }
  return socket;
};
