import type { Server } from 'node:http'
import { WebSocket, WebSocketServer } from 'ws'
import { isClientMessage, type ClientMessage, type ServerMessage } from '../types/websocket'

/** Accept WebSocket connections at /ws on the same HTTP server that serves Express routes. */
export function attachWebSocketServer(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' })
  wss.on('connection', handleConnection)
  return wss
}

/** Serialize a server message and send it only if the recipient’s socket is still open. */
function sendMessage(socket: WebSocket, message: ServerMessage) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message))
  }
}

/** Dispatch validated requests by type. Room and move handlers currently log requests without changing game state. */
function handleMessage(
  socket: WebSocket,
  message: ClientMessage
) {
  switch (message.type) {
    case 'CREATE_ROOM':
      console.log('Player wants to create a room')
      break

    case 'JOIN_ROOM':
      console.log('Join room:', message.payload.roomId)
      break

    case 'MAKE_MOVE':
      console.log('Move from:', message.payload.from)
      console.log('Move to:', message.payload.to)
      break

    case 'LEAVE_ROOM':
      console.log('Player wants to leave the room')
      break

    default:
      sendMessage(socket, {
        type: 'ERROR',
        payload: {
          message: 'Unknown message type',
        },
      })
  }
}

/** Register handlers for one player connection and send a welcome message. */
function handleConnection(socket: WebSocket) {
  console.log('A player connected')

  // Reject malformed JSON and invalid message payloads before dispatching a request.
  socket.on('message', (data) => {
    let message: unknown

    try {
      message = JSON.parse(data.toString())
    } catch {
      sendMessage(socket, {
        type: 'ERROR',
        payload: {
          message: 'Invalid JSON',
        },
      })

      return
    }

    if (!isClientMessage(message)) {
      sendMessage(socket, {
        type: 'ERROR',
        payload: {
          message: 'Invalid message format',
        },
      })

      return
    }

    handleMessage(socket, message)
  })

  // Log when this player disconnects.
  socket.on('close', () => {
    console.log('A player disconnected')
  })

  // Report errors for this connection separately from invalid client messages.
  socket.on('error', (error) => {
    console.error('WebSocket error:', error)
  })

  sendMessage(socket, {
    type: 'CONNECTED',
    payload: {
      message: 'Connected to chess server',
    },
  })
}
