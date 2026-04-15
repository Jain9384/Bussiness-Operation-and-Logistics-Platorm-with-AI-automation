import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5002';

export const useRealtime = () => {
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef(null);

    useEffect(() => {
        const socket = io(SOCKET_URL);
        socketRef.current = socket;

        socket.on('connect', () => {
            setIsConnected(true);
            console.log('[WebSocket] Connected');
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            console.log('[WebSocket] Disconnected');
        });

        return () => {
            if (socket) socket.disconnect();
        };
    }, []);

    return {
        socket: socketRef.current,
        isConnected
    };
};

export default useRealtime;
