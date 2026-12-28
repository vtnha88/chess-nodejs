import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { ArrowDownUp, Infinity as InfinityIcon, Plus, Users } from 'lucide-react';
import { ChessBoard } from './ChessBoard';
import { MoveHistory } from './MoveHistory';
import { Player } from './Player';

/** Manage a local match and replay earlier positions without discarding later moves. */
export default function Game({ hidden, name }: { hidden: boolean; name: string }) {
    const [moves, setMoves] = useState<string[]>([])
    const [ply, setPly] = useState(0)
    const dialog = useRef<HTMLDialogElement>(null)
    const [flipped, setFlipped] = useState(false)
    const [angled, setAngled] = useState(true)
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

    const history = game.history({ verbose: true })
    const top = flipped ? 'w' : 'b'
    const bottom = flipped ? 'b' : 'w'

    useEffect(() => {
        if (finished && !hidden) dialog.current?.showModal()
    }, [finished, hidden])

    /** Reset the board only after the players confirm the new game. */
    function restart() {
        dialog.current?.close()
        setMoves([])
        review(0)
        setFlipped(false)
    }

    return (
        <div hidden={hidden}>
            <main className="mx-auto grid max-w-[680px] grid-cols-1 items-center justify-center gap-4 px-3 py-2 min-[900px]:max-w-none min-[900px]:grid-cols-[min(58vw,clamp(450px,100svh_-_240px,720px))_min(32vw,340px)] min-[900px]:gap-10 min-[900px]:py-4">
                {/* Flipping the board swaps the player panels without changing whose turn it is. */}
                <section aria-label="Chess game" className="min-w-0">
                    <Player color={top} active={active === top} name={name} history={history} />
                    {/* Block moves during history review and after the game ends. */}
                    <ChessBoard
                        game={game}
                        angled={angled}
                        flipped={flipped}
                        selected={selected}
                        promotion={promotion}
                        targets={targets}
                        disabled={reviewing || finished}
                        onPlay={play}
                        onCancelPromotion={() => setPromotion(null)}
                    />
                    <Player color={bottom} active={active === bottom} name={name} history={history} />
                </section>
                <aside className="mb-4 rounded-2xl border border-control bg-panel shadow-xl min-[900px]:mb-0">
                    <div className="flex flex-wrap items-center gap-3 border-b border-control p-4">
                        <div className="hidden size-10 place-items-center rounded-xl bg-mint/10 text-mint min-[1100px]:grid"><Users /></div>
                        <div><h1 className="text-xl font-bold tracking-tight">Local game</h1><p className="flex items-center gap-1.5 text-sm text-muted"><InfinityIcon size={17} /> Untimed · 2 players</p></div>
                        <div role="group" aria-label="Board view" className="ml-auto flex rounded-xl bg-canvas p-1">
                            {['2D', '2.5D'].map(view => (
                                <button key={view} aria-pressed={angled === (view === '2.5D')} onClick={() => setAngled(view === '2.5D')}
                                    className="rounded-lg px-2.5 py-2 text-sm font-semibold text-muted aria-pressed:bg-mint aria-pressed:text-canvas">
                                    {view}
                                </button>
                            ))}
                        </div>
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
                    <div className="flex gap-3 border-t border-control p-5">
                        <button className="primary flex-1" onClick={() => moves.length ? dialog.current?.showModal() : restart()}>
                            <Plus size={20} /> New game
                        </button>
                        <button title="Flip board" aria-label="Flip board" className="grid size-13 place-items-center rounded-xl border border-control hover:bg-control" onClick={() => setFlipped(!flipped)}>
                            <ArrowDownUp size={20} />
                        </button>
                    </div>
                </aside>
            </main>
            {/* Escape or the secondary action returns to the existing board. */}
            <dialog ref={dialog} aria-labelledby="game-prompt" className="m-auto w-[min(90vw,390px)] rounded-2xl border border-control bg-card p-7 text-white backdrop:bg-black/65">
                <h2 id="game-prompt" className="text-2xl font-bold">{finished ? status : 'Start a new game?'}</h2>
                <p className="my-5 text-muted">A new game will clear this match’s move history.</p>
                <div className="flex items-center justify-between gap-3">
                    <button className="p-2 hover:text-mint" onClick={() => dialog.current?.close()}>{finished ? 'View board' : 'Cancel'}</button>
                    <button className="primary" onClick={restart}>New game</button>
                </div>
            </dialog>
        </div>
    )
}
