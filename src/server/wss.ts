import { parseJson } from '../common/json'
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
      sendError(socket, 'Unknown message type')
  }
}

/** Keep the error envelope consistent for all rejected messages. */
function sendError(socket: WebSocket, message: string) {
  sendMessage(socket, { type: 'ERROR', payload: { message } })
}

/** Reject malformed JSON and invalid message payloads before dispatch. */
function handleIncomingMessage(socket: WebSocket, text: string) {
  const message = parseJson(text)
  if (message === undefined) return sendError(socket, 'Invalid JSON')
  if (!isClientMessage(message)) return sendError(socket, 'Invalid message format')
  handleMessage(socket, message)
}

/** Register handlers for one player connection and send a welcome message. */
function handleConnection(socket: WebSocket) {
  console.log('A player connected')
  socket.on('message', data => handleIncomingMessage(socket, data.toString()))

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
