import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Bot, Globe, LogOut, Users } from 'lucide-react'
import { useWebSocket } from '../hooks/useWebSocket'
import { logout } from '../services/authService'
import Game from './Game'

/** Keep the local board mounted when a player returns to the lobby. */
export default function Lobby({ name, brand }: { name: string; brand: ReactNode }) {
  const [screen, setScreen] = useState<'lobby' | 'playing' | 'paused'>('lobby')
  const [error, setError] = useState('')
  const playing = screen === 'playing'

  return (
    <>
      <header className="flex h-17 items-center justify-between border-b border-control bg-panel px-[5%]">
        {playing ? (
          <button className="flex items-center gap-2 font-semibold hover:text-mint" onClick={() => setScreen('paused')}>
            <ArrowLeft size={19} /> Lobby
          </button>
        ) : brand}
        <button className="flex items-center gap-2 text-sm text-muted hover:text-white" onClick={() => logout().catch(() => setError('Could not log out. Please try again.'))}>
          <LogOut size={17} /> Log out
        </button>
      </header>
      {error && <p role="alert" className="p-3 text-center text-red-400">{error}</p>}
      <div hidden={playing}>
        <main className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
          <h1 className="mb-7 text-3xl font-bold tracking-tight wrap-anywhere sm:text-4xl">Welcome, <span className="text-mint">{name}</span></h1>
          <section className="relative isolate overflow-hidden rounded-3xl border border-control bg-panel p-6 sm:p-11">
            <img src="/night.svg" alt="" className="absolute right-0 bottom-0 -z-10 h-[136%] w-[52%] mask-l-from-50% opacity-30 sm:opacity-100" />
            <Users className="mb-6 text-mint" size={32} />
            <h2 className="text-3xl font-bold tracking-tight">Local game</h2>
            <p className="mt-2 mb-7 text-muted">Two players, one device. No time limit.</p>
            <button className="primary" onClick={() => setScreen('playing')}>
              {screen === 'paused' ? 'Resume game' : 'Play now'} <ArrowRight size={18} />
            </button>
          </section>
          {/* These modes are previews, not matchmaking controls. */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[{ icon: Globe, title: 'Play online' }, { icon: Bot, title: 'Play against AI' }].map(({ icon: Icon, title }) => (
              <div key={title} className="flex items-center gap-3 rounded-2xl border border-control bg-panel p-5">
                <Icon className="text-muted" /> <h2 className="font-semibold">{title}</h2>
                <span className="ml-auto rounded-full bg-control/60 px-3 py-1 text-xs text-muted">Coming soon</span>
              </div>
            ))}
          </div>
          {import.meta.env.DEV && <RoomTools />}
        </main>
      </div>
      {screen !== 'lobby' && <Game name={name} hidden={!playing} />}
    </>
  )
}

/** Send development requests without implying that a multiplayer match has started. */
function RoomTools() {
  const { connected, sendMessage } = useWebSocket()
  const [feedback, setFeedback] = useState('')

  /** Report socket delivery separately from server acceptance. */
  function requestRoom(join: boolean) {
    const sent = sendMessage(join ? { type: 'JOIN_ROOM', payload: { roomId: 'ROOM_001' } } : { type: 'CREATE_ROOM' })
    setFeedback(sent ? 'Test request sent. No game started.' : 'Request failed.')
  }

  return (
    <details className="mt-7 text-sm text-muted">
      <summary className="cursor-pointer">Developer tools · Room tests</summary>
      <fieldset disabled={!connected} className="my-3 flex gap-4 text-mint disabled:opacity-50">
        <button onClick={() => requestRoom(false)}>Create room</button>
        <button onClick={() => requestRoom(true)}>Join ROOM_001</button>
      </fieldset>
      <p role="status">{connected ? feedback : 'Room server unavailable'}</p>
    </details>
  )
}
