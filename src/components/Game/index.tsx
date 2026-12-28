import { useMemo, useState, type ReactNode } from 'react';
import { Chess, type Square } from 'chess.js';
import { ArrowDownUp, Infinity as InfinityIcon, Plus, Users } from 'lucide-react';
import { ChessBoard } from './ChessBoard';
import { MoveHistory } from './MoveHistory';
import { Player } from './Player';
import { useWebSocket } from '../../hooks/useWebSocket';
import { logout } from '../../services/authService'

const opening = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb6', 'O-O', 'd6']

/** Manage the local chess position, move history, and player controls. Room requests do not sync moves yet. */
export default function Game({ hidden, brand }: { hidden: boolean; brand: ReactNode }) {
    const { connected, sendMessage } = useWebSocket()
    const [moves, setMoves] = useState(opening)
    const [ply, setPly] = useState(opening.length)
    const [flipped, setFlipped] = useState(false)
    const [selected, setSelected] = useState<Square | null>(null)
    const [promotion, setPromotion] = useState<Square | null>(null)
    // Replay only the first ply half-moves so reviewing a position keeps the rest of the game intact.
    const game = useMemo(() => {
        const position = new Chess()
        for (const move of moves.slice(0, ply)) position.move(move)
        return position
    }, [moves, ply])
    const reviewing = ply !== moves.length
    const finished = game.isGameOver()
    const targets = selected ? game.moves({ square: selected, verbose: true }) : []

    /** Show the position after the given number of half-moves and clear any pending selection or promotion. */
    function review(index: number) {
        setSelected(null)
        setPromotion(null)
        setPly(index)
    }

    /** Ask the server to create a room without changing the local game. */
    function handleCreateRoom() {
        sendMessage({
            type: 'CREATE_ROOM',
        })
    }

    /** Send a join request for the fixed test room until the lobby provides a room ID. */
    function handleJoinRoom() {
        sendMessage({
            type: 'JOIN_ROOM',
            payload: {
                roomId: 'ROOM_001',
            },
        })
    }

    /** Select a piece or play a legal move. For promotion, wait for the player to choose a piece before recording the move. */
    function play(square: Square, choice?: string) {
        const target = targets.find(move => move.to === square)
        if (!target) {
            setSelected(game.get(square)?.color === game.turn() && square !== selected ? square : null)
            return
        }
        if (target.promotion && !choice) {
            setPromotion(square)
            return
        }
        const move = targets.find(move => move.to === square && move.promotion === choice)
        if (move) {
            setMoves([...moves, move.san])
            review(ply + 1)
        }
    }

    const status = reviewing ? 'Reviewing moves' : game.isCheckmate() ? `${game.turn() === 'w' ? 'Black' : 'White'} wins by checkmate` : finished ? 'Draw' : game.inCheck() ? 'Check' : ''
    const active = reviewing || finished ? null : game.turn()

    return (
        <div hidden={hidden} className="min-h-svh bg-[#f5f8f6] text-[#14231f] antialiased">
            <header className="flex h-16 items-center justify-between border-b border-black/8 bg-white px-[5%]">
                {brand}
                {/* The indicator shows the WebSocket connection, not whether an opponent has joined. */}
                <div className='flex gap-3 p-5 items-center'>
                    <span
                        className={`size-2.5 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'
                            }`}
                    />

                    <span className="text-sm font-medium">
                        {connected ? 'Connected' : 'Disconnected'}
                    </span>
                    <button
                        type="button"
                        onClick={() => logout().catch(console.error)}
                        className="rounded-lg border border-control px-5 py-2 text-sm font-semibold hover:bg-mint"
                    >
                        Log out
                    </button>
                </div>
            </header>
            <main className="mx-auto grid max-w-[680px] items-center justify-center gap-4 px-3 py-2 min-[900px]:max-w-none min-[900px]:grid-cols-[min(58vw,clamp(450px,100svh_-_240px,720px))_min(32vw,340px)] min-[900px]:gap-10 min-[900px]:py-4">
                {/* Flipping the board swaps the player panels without changing whose turn it is. */}
                <section aria-label="Chess game" className="min-w-0">
                    <Player color={flipped ? 'w' : 'b'} active={active === (flipped ? 'w' : 'b')} />
                    {/* Block moves during history review and after the game ends. */}
                    <ChessBoard
                        game={game}
                        flipped={flipped}
                        selected={selected}
                        promotion={promotion}
                        targets={targets}
                        disabled={reviewing || finished}
                        onPlay={play}
                        onCancelPromotion={() => setPromotion(null)}
                    />
                    <Player color={flipped ? 'b' : 'w'} active={active === (flipped ? 'b' : 'w')} />
                </section>
                <aside className="mb-4 rounded-2xl border border-black/8 bg-white shadow-sm min-[900px]:mb-0">
                    <div className="flex items-center gap-3 border-b border-black/8 p-5">
                        <div className="grid size-11 place-items-center rounded-xl bg-mint text-accent"><Users /></div>
                        <div><h1 className="text-xl font-bold tracking-tight">Local game</h1><p className="flex items-center gap-1.5 text-sm text-muted"><InfinityIcon size={17} /> Untimed · 2 players</p></div>
                    </div>
                    {/* Review earlier positions without discarding later moves. */}
                    <MoveHistory
                        moves={moves}
                        ply={ply}
                        hidden={hidden}
                        status={status}
                        onReview={review}
                    />
                    {/* New game clears the local history; flipping only changes the viewing angle. */}
                    <div className="flex gap-3 border-t border-black/8 p-5">
                        <button className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#14231f] font-semibold text-white hover:bg-accent" onClick={() => { if (!moves.length || confirm('Start a new game and clear the current moves?')) { setMoves([]); review(0); setFlipped(false) } }}><Plus size={20} /> New game</button>
                        <button title="Flip board" aria-label="Flip board" className="grid size-12 place-items-center rounded-xl border border-control hover:bg-mint" onClick={() => setFlipped(!flipped)}><ArrowDownUp size={20} /></button>
                    </div>
                    {/* These buttons send test room requests without changing the local board. */}
                    <div className="flex gap-3 border-t border-black/8 p-5">
                        <button
                            type="button"
                            disabled={!connected}
                            onClick={handleCreateRoom}
                            className="rounded-xl bg-accent px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Create Room
                        </button>
                        <button
                            type="button"
                            disabled={!connected}
                            onClick={handleJoinRoom}
                            className="rounded-xl border border-control px-5 py-3 font-semibold disabled:opacity-50"
                        >
                            Join Room
                        </button>
                    </div>
                </aside>
            </main>
        </div>
    )
}
