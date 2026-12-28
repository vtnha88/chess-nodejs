import type { Chess, Move, Square } from 'chess.js'
import { Piece } from './Piece'

const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', k: 'king', q: 'queen' }
const promotionChoices = ['q', 'r', 'b', 'n'] as const

type ChessBoardProps = {
    game: Chess
    flipped: boolean
    selected: Square | null
    promotion: Square | null
    targets: Move[]
    disabled: boolean
    onPlay: (square: Square, choice?: typeof promotionChoices[number]) => void
    onCancelPromotion: () => void
}

export function ChessBoard({
    game, flipped, selected, promotion, targets, disabled, onPlay, onCancelPromotion,
}: ChessBoardProps) {
    const last = game.history({ verbose: true }).at(-1)
    const squares = game.board().flat()
    if (flipped) squares.reverse()

    function renderSquare(piece: typeof squares[number], index: number) {
        const position = flipped ? 63 - index : index
        const file = 'abcdefgh'[position % 8]
        const rank = 8 - Math.floor(position / 8)
        const square = `${file}${rank}` as Square
        const light = (position + Math.floor(position / 8)) % 2 === 0
        const marked = square === last?.from || square === last?.to
        const legal = targets.some(move => move.to === square)
        const background = selected === square ? 'bg-[#f8d771]' : marked ? light ? 'bg-[#e4ed9e]' : 'bg-[#b7d477]' : light ? 'bg-[#eff2df]' : 'bg-[#70a28b]'
        return (
            <button key={square} disabled={disabled || !!promotion} onClick={() => onPlay(square)}
                aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${names[piece.type]}` : ''}`}
                className={`relative grid place-items-center text-[clamp(9px,1vw,13px)] font-bold enabled:hover:brightness-95 focus-visible:-outline-offset-3 disabled:cursor-default ${background} ${light ? 'text-[#467862]' : 'text-white'}`}>
                {index % 8 === 0 && <span className="absolute top-0 left-1">{rank}</span>}
                {index >= 56 && <span className="absolute right-1 bottom-0">{file}</span>}
                {piece && <Piece {...piece} />}
                {legal && <span className={`absolute aspect-square rounded-full ${piece ? 'w-full border-5 border-black/25' : 'w-[28%] bg-black/25'}`} />}
            </button>
        )
    }

    return (
        <div className="relative grid aspect-square grid-cols-8 grid-rows-8 overflow-hidden rounded-xl shadow-md">
            {squares.map(renderSquare)}
            {promotion && (
                <div className="absolute inset-0 flex flex-wrap items-center justify-center bg-black/40">
                    <div className="rounded-xl bg-white p-3 text-center">
                        <p>Promote pawn</p>
                        <div className="flex">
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
