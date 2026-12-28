import { useLayoutEffect, useRef } from 'react'
import type { Chess, Move, Square } from 'chess.js'
import { Piece } from './Piece'
import { SculptedPiece } from './SculptedPiece'
import './board.css'

const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', k: 'king', q: 'queen' }
const promotionChoices = ['q', 'r', 'b', 'n'] as const

type ChessBoardProps = {
    game: Chess
    angled: boolean
    flipped: boolean
    selected: Square | null
    promotion: Square | null
    targets: Move[]
    disabled: boolean
    onPlay: (square: Square, choice?: typeof promotionChoices[number]) => void
    onCancelPromotion: () => void
}

/** Display the board from either side and pass square clicks and promotion choices to the game. */
export function ChessBoard({
    game, angled, flipped, selected, promotion, targets, disabled, onPlay, onCancelPromotion,
}: ChessBoardProps) {
    const history = game.history({ verbose: true })
    const last = history.at(-1)
    const previousPly = useRef(history.length)
    const board = useRef<HTMLDivElement>(null)
    const squares = game.board().flat()
    if (flipped) squares.reverse()

    // Animate in board coordinates so the perspective also applies to the travel path.
    useLayoutEffect(() => {
        const forward = history.length === previousPly.current + 1
        previousPly.current = history.length
        if (!angled || !forward || !last || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        function slide(from: string, to: string) {
            const piece = board.current?.querySelector(`[data-square="${to}"] .board-piece`)
            const direction = flipped ? -100 : 100
            const horizontal = (from.charCodeAt(0) - to.charCodeAt(0)) * direction
            const vertical = (Number(to[1]) - Number(from[1])) * direction
            piece?.animate([
                { translate: `${horizontal}% ${vertical}%` },
                { translate: '0% 0%' },
            ], { duration: 260, easing: 'cubic-bezier(.2,.75,.3,1)' })
        }

        slide(last.from, last.to)
        if (last.isKingsideCastle()) slide(`h${last.from[1]}`, `f${last.from[1]}`)
        if (last.isQueensideCastle()) slide(`a${last.from[1]}`, `d${last.from[1]}`)
    }, [angled, flipped, history.length, last])

    /** Map a screen position to its chess coordinate and highlight selections, legal targets, and the last move. */
    function renderSquare(piece: typeof squares[number], index: number) {
        const position = flipped ? 63 - index : index
        const file = 'abcdefgh'[position % 8]
        const rank = 8 - Math.floor(position / 8)
        const square = `${file}${rank}` as Square
        const light = (position + Math.floor(position / 8)) % 2 === 0
        const marked = square === last?.from || square === last?.to
        const legal = targets.some(move => move.to === square)
        const checked = piece?.type === 'k' && piece.color === game.turn() && game.inCheck()
        const background = checked ? 'bg-red-400' : selected === square ? 'bg-[#e8d47a]' : marked ? light ? 'bg-[#e4ed9e]' : 'bg-[#b7d477]' : light ? 'bg-[#e9eddc]' : 'bg-[#709e87]'
        return (
            <button key={square} data-square={square} aria-pressed={selected === square} disabled={disabled || !!promotion} onClick={() => onPlay(square)}
                aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${names[piece.type]}` : ''}`}
                className={`relative grid place-items-center text-[clamp(9px,1vw,13px)] font-bold enabled:hover:brightness-95 focus-visible:-outline-offset-3 disabled:cursor-default ${background} ${light ? 'text-[#467862]' : 'text-white'}`}>
                {/* Keep rank and file labels on the left and bottom edges in either orientation. */}
                {index % 8 === 0 && <span className="absolute top-0 left-1">{rank}</span>}
                {index >= 56 && <span className="absolute right-1 bottom-0">{file}</span>}
                {piece && (angled ? <span className="board-piece"><SculptedPiece {...piece} /></span> : <Piece {...piece} />)}
                {/* Mark empty destinations with a dot and occupied destinations with a ring. */}
                {legal && <span className={`absolute aspect-square rounded-full ${piece ? 'w-full border-5 border-black/25' : 'w-[28%] bg-black/25'}`} />}
            </button>
        )
    }

    return (
        <div className={`relative isolate ${angled ? 'board-stage' : 'aspect-square'}`}>
            <div ref={board} className={`grid size-full grid-cols-8 grid-rows-8 overflow-hidden rounded-xl shadow-md ${angled ? 'board-angled' : ''}`}>
                {squares.map(renderSquare)}
            </div>
            {/* Pause board input until the player chooses a promotion piece or cancels. */}
            {promotion && (
                <div className="absolute inset-0 flex flex-wrap items-center justify-center bg-black/40">
                    <div className="rounded-xl border border-control bg-card p-3 text-center">
                        <p>Promote pawn</p>
                        <div className="my-3 flex rounded-lg bg-[#91aa9e]">
                            {promotionChoices.map(type => (
                                <button key={type} aria-label={names[type]} className="size-14 hover:bg-mint"
                                    onClick={() => onPlay(promotion, type)}>
                                    <Piece type={type} color={game.turn()} />
                                </button>
                            ))}
                        </div>
                        <button onClick={onCancelPromotion}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    )
}
