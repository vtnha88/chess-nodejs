import { useEffect, useRef } from 'react'
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, History } from 'lucide-react'

type MoveHistoryProps = {
    moves: readonly string[]
    ply: number
    hidden: boolean
    status: string
    onReview: (index: number) => void
}

/** Group White and Black moves into rows and let the player review any position without editing the game. */
export function MoveHistory({ moves, ply, hidden, status, onReview }: MoveHistoryProps) {
    const history = useRef<HTMLDivElement>(null)
    const reviewing = ply !== moves.length
    const controls = [
        { label: 'First position', icon: ChevronFirst, index: 0 },
        { label: 'Previous move', icon: ChevronLeft, index: ply - 1 },
        { label: 'Next move', icon: ChevronRight, index: ply + 1 },
        { label: 'Latest position', icon: ChevronLast, index: moves.length },
    ]

    // Scroll only when the selected row falls outside the visible part of the move list.
    useEffect(() => {
        const list = history.current
        const row = list?.children[Math.ceil(ply / 2) - 1]
        if (!list || !row) return
        const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top
        if (offset < 0 || offset + row.clientHeight > list.clientHeight) list.scrollTop += offset
    }, [ply, hidden])

    return (
        <div className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold"><History size={19} /> Move history</h2>
            <div ref={history} className="h-[clamp(150px,30svh,285px)] overflow-y-auto text-sm tabular-nums">
                {!moves.length && <p className="text-muted">White moves first. Select a piece to begin.</p>}
                {/* Pair White and Black moves by turn, allowing the last row to contain only White’s move. */}
                {Array.from({ length: Math.ceil(moves.length / 2) }, (_, row) => (
                    <div key={row} className="grid grid-cols-[40px_1fr_1fr] items-center rounded-md px-2 py-1 odd:bg-[#f5f8f6]">
                        <span className="text-muted">{row + 1}.</span>
                        {moves.slice(row * 2, row * 2 + 2).map((move, column) => {
                            // Each row holds two half-moves. Position zero is the starting board.
                            const index = row * 2 + column + 1
                            return <button key={index} aria-current={index === ply ? 'step' : undefined} onClick={() => onReview(index)} className={`rounded-md px-2 py-1 text-left font-semibold hover:bg-mint ${index === ply ? 'bg-mint text-accent' : ''}`}>{move}</button>
                        })}
                    </div>
                ))}
            </div>
            <div className="mt-4 flex justify-between rounded-xl bg-[#f2f5f3] p-1">
                {/* Disable navigation to the current position or beyond either end of the history. */}
                {controls.map(({ label, icon: Icon, index }) => (
                    <button
                        key={label}
                        title={label}
                        aria-label={label}
                        disabled={index < 0 || index > moves.length || index === ply}
                        onClick={() => onReview(index)}
                        className="grid h-9 flex-1 place-items-center rounded-lg enabled:hover:bg-white disabled:cursor-default disabled:opacity-30"
                    >
                        <Icon size={20} />
                    </button>
                ))}
            </div>
            {/* Show Resume only when the board is displaying an earlier position. */}
            {status && <p role="status" className="mt-3 text-center font-semibold text-accent">{status} {reviewing && <button className="underline" onClick={() => onReview(moves.length)}>Resume</button>}</p>}
        </div>
    )
}
