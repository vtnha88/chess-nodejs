import 'dotenv/config'
import { createServer } from 'node:http'
import { app } from './app'
import { attachWebSocketServer } from './wss'

const port = process.env.PORT || 3000
const server = createServer(app)
attachWebSocketServer(server)

server.listen(port, () => {
  console.log(`Server running on port ${port}`)
})
