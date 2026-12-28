import { useState } from 'react'
import Lobby from './components/Lobby'
import Login from './components/Login'
import Register from './components/Register'
import { useAuth } from './hooks/useAuth'

/** Keep the lobby and its socket private until Supabase restores the session. */
export default function App() {
  const [registering, setRegistering] = useState(false)
  const { user, loading } = useAuth()
  const brand = (
    <span className="flex items-center gap-2 text-[28px] font-bold tracking-[-1.4px]">
      <svg viewBox="0 0 40 40" width="34" height="34" className="fill-mint" aria-hidden="true">
        <path d="M7 33h27v5H5v-3zm2-3c0-6 12-9 12-15l-10 8-7-5L15 6l-1-5 7 3C34 5 36 19 32 30Z" />
        <circle cx="16" cy="11" r="1.6" className="fill-canvas" />
      </svg>
      Chess Nodejs
    </span>
  )

  if (loading) return <div role="status" className="grid min-h-svh place-items-center">Loading…</div>
  if (user) {
    const username = user.user_metadata.username
    const name = (typeof username === 'string' && username.trim()) || user.email?.split('@')[0] || 'You'
    return <Lobby key={user.id} name={name} brand={brand} />
  }

  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] desktop:grid-cols-2 desktop:grid-rows-1">
      {/* Keep the landscape anchored to the bottom of the poster. */}
      <aside className="poster relative isolate overflow-hidden border-control desktop:border-r">
        <img className="absolute inset-x-0 bottom-0 -z-10 h-full w-full" src="/night.svg" alt="" />
        <div className="px-[7%] pt-6 desktop:pt-[5vh]">{brand}</div>
        <p className="absolute top-[18%] hidden w-full text-center text-[min(5.6vw,8.4vh)] leading-none font-bold tracking-[-0.065em] desktop:block">
          Make your <em className="font-serif font-medium text-mint">move.</em>
        </p>
      </aside>
      {/* Both screens use the same form layout and validation. */}
      <section className="grid place-items-center px-[7%] py-10">
        {registering ? <Register onLogin={() => setRegistering(false)} /> : <Login onRegister={() => setRegistering(true)} />}
      </section>
    </main>
  )
}
