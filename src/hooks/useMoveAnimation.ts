import { useLayoutEffect, useRef } from 'react'
import type { Move } from 'chess.js'

/** Translate one piece in board coordinates, reversing both axes for Black's view. */
function slide(board: HTMLDivElement, from: string, to: string, flipped: boolean) {
    const piece = board.querySelector(`[data-square="${to}"] .board-piece`)
    const direction = flipped ? -100 : 100
    const horizontal = (from.charCodeAt(0) - to.charCodeAt(0)) * direction
    const vertical = (Number(to[1]) - Number(from[1])) * direction
    piece?.animate([
        { translate: `${horizontal}% ${vertical}%` },
        { translate: '0% 0%' },
    ], { duration: 260, easing: 'cubic-bezier(.2,.75,.3,1)' })
}

/** Animate a single forward step, including the rook when castling. */
export function useMoveAnimation(history: readonly Move[], angled: boolean, flipped: boolean) {
    const board = useRef<HTMLDivElement>(null)
    const previousPly = useRef(history.length)

    useLayoutEffect(() => {
        const forward = history.length === previousPly.current + 1
        previousPly.current = history.length
        const last = history.at(-1)
        if (!angled || !forward || !last || !board.current) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        slide(board.current, last.from, last.to, flipped)
        const rank = last.from[1]
        if (last.isKingsideCastle()) slide(board.current, 'h' + rank, 'f' + rank, flipped)
        if (last.isQueensideCastle()) slide(board.current, 'a' + rank, 'd' + rank, flipped)
    }, [angled, flipped, history])

    return board
}
