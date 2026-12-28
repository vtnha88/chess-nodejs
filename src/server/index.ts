import 'dotenv/config'
import { createServer } from 'node:http'
import { app } from './app'
import { attachWebSocketServer } from './wss'

const port = process.env.PORT || 3000
const server = createServer(app)
attachWebSocketServer(server)

// Start HTTP and WebSocket traffic on the same port and log when the server is ready.
server.listen(port, () => {
  console.log(`Server running on port ${port}`)
})
