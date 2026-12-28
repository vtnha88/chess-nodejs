import { useMemo, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import type { Promotion } from '../common/chess'

/** Prioritize review mode and final results over a check warning. */
function getGameStatus(game: Chess, reviewing: boolean, finished: boolean) {
    if (reviewing) return 'Reviewing moves'
    if (game.isCheckmate()) {
        const winner = game.turn() === 'w' ? 'Black' : 'White'
        return winner + ' wins by checkmate'
    }
    if (finished) return 'Draw'
    return game.inCheck() ? 'Check' : ''
}

/** Own the position and move timeline independently of the board's appearance. */
export function useLocalGame() {
    const [moves, setMoves] = useState<string[]>([])
    const [ply, setPly] = useState(0)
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
    function play(square: Square, choice?: Promotion) {
        const target = targets.find(move => move.to === square)
        if (!target) {
            const ownPiece = game.get(square)?.color === game.turn()
            setSelected(ownPiece && square !== selected ? square : null)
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

    /** Clear the timeline and any pending move. */
    function reset() {
        setMoves([])
        review(0)
    }

    const history = useMemo(() => game.history({ verbose: true }), [game])
    const status = getGameStatus(game, reviewing, finished)
    const active = reviewing || finished ? null : game.turn()

    return {
        game, moves, history, ply, status, active, finished, reviewing,
        selected, promotion, targets, play, review, reset,
        cancelPromotion: () => setPromotion(null),
    }
}
