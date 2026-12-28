import { promotionChoices, type Promotion } from '../../common/chess'
import { useMoveAnimation } from '../../hooks/useMoveAnimation'
import { SQUARES, type Chess, type Move, type Piece as ChessPiece, type Square } from 'chess.js'
import { Piece } from './Piece'
import { SculptedPiece } from './SculptedPiece'
import './board.css'

const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', k: 'king', q: 'queen' }
const flippedSquares = [...SQUARES].reverse()

/** Describe occupied squares for screen readers and use the coordinate alone for empty ones. */
function getSquareLabel(square: Square, piece?: ChessPiece) {
    if (!piece) return square
    const color = piece.color === 'w' ? 'white' : 'black'
    return `${square} ${color} ${names[piece.type]}`
}

type ChessBoardProps = {
    game: Chess
    history: readonly Move[]
    angled: boolean
    flipped: boolean
    selected: Square | null
    promotion: Square | null
    targets: Move[]
    disabled: boolean
    onPlay: (square: Square, choice?: Promotion) => void
    onCancelPromotion: () => void
}

/** Display the board from either side and pass square clicks and promotion choices to the game. */
export function ChessBoard({
    game, history, angled, flipped, selected, promotion, targets, disabled, onPlay, onCancelPromotion,
}: ChessBoardProps) {
    const board = useMoveAnimation(history, angled, flipped)
    const last = history.at(-1)
    const squares = flipped ? flippedSquares : SQUARES
    const legalTargets = new Set(targets.map(move => move.to))
    const checkedColor = game.inCheck() ? game.turn() : null

    /** Check takes priority over selection, then the last move and the normal board colors. */
    function getBackground(square: Square, piece: ChessPiece | undefined, light: boolean) {
        if (piece?.type === 'k' && piece.color === checkedColor) return 'bg-red-400'
        if (square === selected) return 'bg-[#e8d47a]'
        if (square === last?.from || square === last?.to) {
            return light ? 'bg-[#e4ed9e]' : 'bg-[#b7d477]'
        }
        return light ? 'bg-[#e9eddc]' : 'bg-[#709e87]'
    }

    /** Use the board coordinate for game state and the screen index only for edge labels. */
    function renderSquare(square: Square, index: number) {
        const piece = game.get(square)
        const light = game.squareColor(square) === 'light'
        const background = getBackground(square, piece, light)
        const [file, rank] = square

        return (
            <button
                key={square}
                data-square={square}
                aria-pressed={selected === square}
                aria-label={getSquareLabel(square, piece)}
                disabled={disabled || !!promotion}
                onClick={() => onPlay(square)}
                className={`relative grid place-items-center text-[clamp(9px,1vw,13px)] font-bold enabled:hover:brightness-95 focus-visible:-outline-offset-3 disabled:cursor-default ${background} ${light ? 'text-[#467862]' : 'text-white'}`}>
                {/* Keep rank and file labels on the left and bottom edges in either orientation. */}
                {index % 8 === 0 && <span className="absolute top-0 left-1">{rank}</span>}
                {index >= 56 && <span className="absolute right-1 bottom-0">{file}</span>}
                {piece && angled && <span className="board-piece"><SculptedPiece {...piece} /></span>}
                {piece && !angled && <Piece {...piece} />}
                {/* Mark empty destinations with a dot and occupied destinations with a ring. */}
                {legalTargets.has(square) && (
                    <span className={`absolute aspect-square rounded-full ${piece ? 'w-full border-5 border-black/25' : 'w-[28%] bg-black/25'}`} />
                )}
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
