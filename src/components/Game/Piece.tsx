import type { Color, PieceSymbol } from 'chess.js'

const shapes = {
  p: <path d="M10 40v-3q0-5 7-9-6-7 1-13a7 7 0 1 1 12 0q7 6 1 13 7 4 7 9v3Z" />,
  r: <path d="M9 40v-5l4-4V18l-4-4V6h6v5h6V6h6v5h6V6h6v8l-4 4v13l4 4v5Z" />,
  n: <path d="M9 40v-5q0-6 9-11l4-6-10 8-6-5L17 8l-1-5 8 3q15 1 15 29v5Z" />,
  b: <path d="M7 40v-4q1-3 10-5l1-4Q6 18 21 9a4 4 0 1 1 6 0q15 9 3 18l1 4q9 2 10 5v4Z" />,
  q: <>
    <path d="M10 40v-5l3-5L5 12l11 10-2-14 8 13 2-15 3 15 7-13-2 14 11-10-8 18 3 5v5Z" />
    {[5, 14, 24, 34, 43].map((center, index) => <circle key={center} cx={center} cy={[12, 8, 6, 8, 12][index]} r="2.4" />)}
  </>,
  k: <>
    <path d="M24 3v10m-5-6h10" strokeWidth="3.5" />
    <path d="M10 40v-5l2-6C-1 14 13 9 19 17q5-12 10 0c6-8 20-3 7 12l2 6v5Z" />
  </>,
}

const details = {
  p: 'M13 35h22', r: 'M12 35h24M15 30h18M14 18h20',
  b: 'M11 36h26M18 31h12M19 27h10M28 14l-6 7',
  n: 'M12 35h24M18 13h1M27 11q9 5 8 19',
  q: 'M13 35h22M14 30h20', k: 'M13 35h22M14 29h20M24 26l-5-8m5 8 5-8',
}

/** Draw the SVG shape for a chess piece using the fill and detail colors for its side. */
export function Piece({ type, color }: { type: PieceSymbol; color: Color }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="w-[85%] drop-shadow-[0_2px_0_#14231f20]" fill={color === 'w' ? '#fffdf6' : '#222e2c'} stroke="#14201e" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* Draw the silhouette first, then overlay contrasting details for the selected piece. */}
      {shapes[type]}
      <path d={details[type]} fill="none" stroke={color === 'w' ? '#14201e' : '#dde8e4'} strokeWidth="1.6" />
    </svg>
  )
}
