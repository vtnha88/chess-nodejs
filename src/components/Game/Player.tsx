import type { Color, Move } from 'chess.js'
import { Piece } from './Piece'

type PlayerProps = { color: Color; active: boolean; name: string; history: Move[] }

/** Show each player's side and captures at the currently displayed position. */
export function Player({ color, active, name, history }: PlayerProps) {
  const white = color === 'w'
  const captures = history.filter(move => move.color === color && move.captured)
  return (
    <div className="flex items-center gap-3 py-3">
      <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? 'bg-mint' : 'bg-[#91aa9e]'}`}>
        <Piece type="k" color={color} />
      </div>
      <div className="min-w-0">
        <h2 className="truncate font-bold">{white ? name : 'Player 2'}</h2>
        <div className="flex items-center text-xs text-muted">
          {white ? 'White' : 'Black'}
          {/* Captures follow their player when the board flips. */}
          {captures.length > 0 && <span aria-label={`${captures.length} pieces captured`} className="ml-2 flex -space-x-2 rounded bg-[#91aa9e] px-1">
            {captures.map(move => move.captured && <span key={move.before} className="w-4"><Piece color={white ? 'b' : 'w'} type={move.captured} /></span>)}
          </span>}
        </div>
      </div>
      {active && <span className="ml-auto flex shrink-0 items-center gap-2 rounded-full bg-mint/10 px-3 py-1.5 text-sm font-semibold text-mint">
        <span className="size-2 rounded-full bg-mint" />{white ? 'Your turn' : 'Player 2’s turn'}
      </span>}
    </div>
  )
}
