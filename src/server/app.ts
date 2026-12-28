import express from 'express'
import cors from 'cors'

export const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

// Report that Express is responding without checking Supabase or WebSocket connectivity.
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'ChessHub API is running!',
  })
})
