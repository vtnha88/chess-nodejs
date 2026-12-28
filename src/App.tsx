import { useEffect, useState } from 'react';
import Game from './components/Game';
import Login from './components/Login';
import Register from './components/Register';
import { useAuth } from './hooks/useAuth';

/** Wait for Supabase to restore the session before mounting the game or showing the auth forms. */
function App() {
  const [registering, setRegistering] = useState(false)
  // const [showLogin, setShowLogin] = useState(location.hash === '#login');
  const { isAuthenticated, loading } = useAuth();

  const brand = (
    <a href="#game" aria-label="Gambit game" className="flex items-center gap-2 text-[27px] leading-none font-extrabold tracking-[-1.6px]">
      <svg viewBox="0 0 40 40" width="36" height="36" fill="currentColor" aria-hidden="true">
        <path d="M7 33h27v5H5v-3zm2-3c0-6 12-9 12-15l-10 8-7-5L15 6l-1-5 7 3C34 5 36 19 32 30Z" />
        <circle cx="16" cy="11" r="1.6" className="fill-mint" />
      </svg>
      Gambit
    </a>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  };

  if (isAuthenticated) {
    return <Game hidden={false} brand={brand} />
  };

  return (
    <>
     
      <main className="grid min-h-svh grid-rows-[auto_1fr] text-[#151d1b] leading-normal antialiased desktop:grid-cols-2 desktop:grid-rows-1">
        {/* Keep the brand visible on small screens but reserve the illustration for desktop. */}
        <aside className="relative grid place-items-center bg-mint p-5 desktop:px-0 desktop:pt-[105px] desktop:pb-[35px]">
          <div className="flex items-center gap-2 text-[27px] leading-[normal] font-extrabold tracking-[-1.6px] desktop:absolute desktop:top-[5%] desktop:left-[7%] desktop:text-[31px]">
            {brand}
          </div>
          <div className="hidden w-[min(94%,78vh,780px)] place-items-center gap-5 desktop:grid" aria-hidden="true">
            <p className="text-[min(4.2vw,6.9vh,74px)] leading-[normal] font-[750] tracking-[-0.065em]">
              Make your move<span className="text-accent">.</span>
            </p>
            <img className="w-full" src="/knight.svg" alt="" />
          </div>
        </aside>
        <section className="grid place-items-center px-[6%] py-10 desktop:px-[9%] desktop:py-13">
          {/* Switch forms in place so the surrounding layout stays mounted. */}
          {registering ? (
            <Register onLogin={() => setRegistering(false)} />
          ) : (
            <Login onRegister={() => setRegistering(true)} />
          )}
        </section>
      </main>
    </>
  )
}

export default App
