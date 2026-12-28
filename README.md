# Chess Nodejs

Chess Nodejs is a browser-based chess app for two players sharing one device. Log in and choose **Play now** in the lobby to start from the standard position, then take turns choosing a piece and its destination.

**Online and AI play are not available yet.** In development, the lobby connects to a Node.js WebSocket server that only validates and logs room and move requests. Two browser tabs do not share a game.

## Quick start

You need Node.js 22.12 or later, npm, and a Supabase project. Run these commands from the repository root:

```sh
npm ci
cp .env.example .env.local
```

If you already have `.env.local`, compare it with [the template](./.env.example) instead of overwriting it.

### 1. Configure the environment

Set these four variables in `.env.local`. Replace the first two values with your Supabase project URL and publishable key. The app initializes the Supabase client on startup, even when you only want to play locally.

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
PORT=3000
VITE_WS_URL=ws://localhost:3000/ws
```

Variables prefixed with `VITE_` are visible to the browser. Never put a Supabase secret or service-role key in them. Keep `.env.local` out of version control.

### 2. Start the backend

In the first terminal, run:

```sh
npm run dev:server
```

Express and WebSocket share the same HTTP server. Open [the health endpoint](http://localhost:3000/api/health) and check that the response contains `"success": true`.

### 3. Start the frontend

In a second terminal, run:

```sh
npm run dev
```

Open [Chess Nodejs](http://localhost:5173). Sign up or log in to enter the lobby. Local chess works without the room server.

## Playing locally

- **Move a piece:** Select it to see legal destinations, then select a destination. When a pawn reaches the last rank, choose a promotion piece.
- **Review a game:** Select a move in **Move history** or use the navigation arrows. Select **Resume** to return to the latest position before playing another move.
- **Flip the board:** Use the flip button to switch perspectives without changing whose turn it is.
- **Return to the lobby:** Choose **Lobby**, then **Resume game** to continue. Refreshing the page or logging out discards the in-memory game.
- **Start over:** Select **New game** and confirm to clear the move history.

## Development status

| Feature | Current behavior |
| --- | --- |
| Local chess | `chess.js` validates moves in the browser and detects check, checkmate, and draws. |
| Registration | **Log in → Sign up** submits an email, password, and username to Supabase Auth. Email confirmation depends on project settings. |
| Login | Supabase email and password authentication gates access to the lobby and board. |
| WebSocket | The server sends `CONNECTED`, validates incoming messages, and returns `ERROR` for invalid JSON or message formats. |
| Multiplayer | Room creation, player assignment, server-side move validation, and board synchronization are not implemented. |

### Verify WebSocket messaging

With both servers running, open the browser console and watch the backend terminal:

1. Log in and expand **Developer tools · Room tests** in the development lobby. The browser console should show a `CONNECTED` message.
2. Select **Create room**. The backend should log `Player wants to create a room`.
3. Select **Join ROOM_001**. The backend should log `Join room: ROOM_001`. The button currently sends a fixed test ID.

If the panel shows **Room server unavailable**, check that `VITE_WS_URL` uses the backend's `PORT` and ends in `/ws`. Restart Vite after editing `.env.local`. After restarting the backend, refresh the browser to reconnect.

## Project structure

| Path | Responsibility |
| --- | --- |
| [src/components/Game/](./src/components/Game/) | React board, pieces, players, move history, and local game state |
| [src/components/AuthForm/](./src/components/AuthForm/) | Shared login and registration form |
| [src/services/authService.ts](./src/services/authService.ts) | Supabase authentication calls |
| [src/hooks/useWebSocket.ts](./src/hooks/useWebSocket.ts) | Browser connection lifecycle and outgoing messages |
| [src/server/index.ts](./src/server/index.ts) | HTTP server startup and WebSocket attachment |
| [src/server/app.ts](./src/server/app.ts) | Express middleware and health endpoint |
| [src/server/wss.ts](./src/server/wss.ts) | WebSocket connections and message handling |
| [src/types/websocket.ts](./src/types/websocket.ts) | Shared message types and incoming client message validation |

## Other commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint. |
| `npm run build` | Run TypeScript checks and build the Vite frontend into `dist/`. |
| `npm run preview` | Preview the built frontend locally. Start the backend separately for WebSocket support. |
