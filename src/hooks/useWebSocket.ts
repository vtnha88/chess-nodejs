import { useEffect, useRef, useState } from 'react';
import type { ClientMessage } from '../types/websocket';

export function useWebSocket() {
    const socketRef = useRef<WebSocket | null>(null);

    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const socket = new WebSocket(
            import.meta.env.VITE_WS_URL
        )

        socketRef.current = socket

        socket.onopen = () => {
            console.log('WebSocket connected')
            setConnected(true)
        }

        socket.onmessage = (event) => {
            try {
                const message: unknown = JSON.parse(event.data)

                console.log('Message from server:', message)
            } catch {
                console.error('Invalid server message')
            }
        }

        socket.onclose = () => {
            console.log('WebSocket disconnected')
            setConnected(false)
        }

        socket.onerror = (error) => {
            console.error('WebSocket error:', error)
        }

        return () => {
            socket.onopen = null
            socket.onmessage = null
            socket.onclose = null
            socket.onerror = null

            socket.close()
            socketRef.current = null
        }
    }, []);

    function sendMessage(message: ClientMessage) {
        const socket = socketRef.current

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            console.error('WebSocket is not connected')
            return false
        }

        socket.send(JSON.stringify(message))

        return true
    };

    return {
        connected,
        sendMessage,
    }
}