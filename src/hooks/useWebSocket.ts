import { useEffect, useRef, useState } from 'react';
import type { ClientMessage } from '../types/websocket';
import { parseJson } from '../common/json'

/** Log server responses without applying them to a local game. */
function handleServerMessage(event: MessageEvent) {
    const message = parseJson(event.data)
    if (message === undefined) {
        console.error('Invalid server message')
        return
    }
    console.log('Message from server:', message)
}

/** Manage the game screen’s WebSocket connection and expose its status and typed send function. */
export function useWebSocket() {
    const socketRef = useRef<WebSocket | null>(null);

    const [connected, setConnected] = useState(false);

    // Open a browser socket for this mount and keep it available across renders.
    useEffect(() => {
        const socket = new WebSocket(
            import.meta.env.VITE_WS_URL
        )

        socketRef.current = socket

        // Enable room controls once the connection is ready.
        socket.onopen = () => {
            console.log('WebSocket connected')
            setConnected(true)
        }

        socket.onmessage = handleServerMessage

        // Disable room controls when the connection closes.
        socket.onclose = () => {
            console.log('WebSocket disconnected')
            setConnected(false)
        }

        // Report connection errors; the close handler updates the connection state.
        socket.onerror = (error) => {
            console.error('WebSocket error:', error)
        }

        // Detach callbacks before closing so an old socket cannot update the next connection’s state.
        return () => {
            socket.onopen = null
            socket.onmessage = null
            socket.onclose = null
            socket.onerror = null

            socket.close()
            socketRef.current = null
        }
    }, []);

    /** Queue a JSON message on an open socket. A true result does not mean the server accepted the request. */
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
