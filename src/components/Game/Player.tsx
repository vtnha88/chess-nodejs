
import { Chess, type Color, type Square } from 'chess.js'
import { ArrowDownUp, Cat, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Dog, History, Infinity as InfinityIcon, Plus, Users } from 'lucide-react'

/** Show the player assigned to this color and indicate when it is their turn. */
export function Player({ color, active }: { color: Color; active: boolean }) {
const players = { w: 'You', b: 'Opponent' }
  const white = color === 'w'
  return (
    <div className="flex items-center gap-3 py-3">
      {/* Tie each avatar to its piece color so it follows the player when the board flips. */}
      <div className={`grid size-11 place-items-center rounded-xl ${white ? 'bg-mint' : 'bg-[#ffdfb9]'}`}>
        {white ? <Cat size={28} /> : <Dog size={28} />}
      </div>
      <div>
        <h2 className="font-bold">{players[color]}</h2>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span className={`size-2.5 rounded-full border border-black/25 ${white ? 'bg-white' : 'bg-[#222e2c]'}`} />
          {white ? 'White' : 'Black'}
        </div>
      </div>
      {/* Hide the turn badge during review and after the game ends. */}
      {active && <span className="ml-auto flex items-center gap-2 rounded-full bg-[#d8f5e8] px-3 py-1.5 text-sm font-semibold text-accent">
        <span className="size-2 rounded-full bg-accent" />{white ? 'Your turn' : 'Opponent’s turn'}
      </span>}
    </div>
  )
}
