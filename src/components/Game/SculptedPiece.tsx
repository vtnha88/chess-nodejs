import { useId } from 'react'
import type { Color, PieceSymbol } from 'chess.js'

const crowns = {
  p: <circle cx="32" cy="23" r="11" />,
  r: <path d="M15 30 12 24V10h9v7h7v-7h8v7h7v-7h9v14l-4 6Z" />,
  n: <>
    <path d="M16 47Q17 39 27 32L31 23 20 30 11 28 9 22 22 10 21 3 31 7Q50 7 49 47Z" />
    <path d="M34 11Q45 16 44 38M17 24l-4 1" fill="none" />
    <circle cx="25" cy="15" r="1.5" fill="currentColor" />
  </>,
  b: <>
    <path d="M24 30Q12 23 32 7Q52 23 40 30Z" />
    <path d="M39 14 31 23" fill="none" strokeWidth="2.6" />
    <circle cx="32" cy="6" r="3" />
  </>,
  q: <>
    <path d="M18 30 10 12 23 21 21 9 29 20 32 6 35 20 43 9 41 21 54 12 46 30Z" />
    {[10, 21, 32, 43, 54].map((center, index) => <circle key={center} cx={center} cy={[12, 9, 6, 9, 12][index]} r="2.7" />)}
  </>,
  k: <>
    <path d="M29 16V11H24V6H29V1H35V6H40V11H35V16Z" />
    <path d="M21 30C5 15 22 9 32 17 42 9 59 15 43 30Z" />
    <path d="M32 17V27" fill="none" />
  </>,
}

/** Share a turned pedestal and vary the silhouette and finish by piece. */
export function SculptedPiece({ color, type }: { color: Color; type: PieceSymbol }) {
  const finish = useId()
  const white = color === 'w'
  const tones = white
    ? ['#a69a80', '#f3ead5', '#fffef6', '#e7ddc5', '#b7aa91', '#fff7df']
    : ['#101816', '#35453f', '#60726c', '#293630', '#101714', '#394a43']

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" color={white ? '#524b3d' : '#070e0b'}
      stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${finish})`}>
      <defs>
        <linearGradient id={finish}>
          {tones.map((tone, index) => <stop key={tone} offset={[0, .18, .33, .58, .86, 1][index]} stopColor={tone} />)}
        </linearGradient>
      </defs>
      <g transform={type === 'p' ? 'translate(5.12 9.6) scale(.84)' : undefined}>
        {/* The knight's neck replaces the usual turned stem. */}
        {type !== 'n' && <path d={type === 'r' ? 'M17 27H47L49 49H15Z' : 'M22 29H42Q39 41 48 49H16Q25 41 22 29Z'} />}
        {crowns[type]}
        {type !== 'n' && <rect x="17" y="29" width="30" height="5" rx="2.5" />}
        <rect x="13" y="46" width="38" height="5" rx="2.5" />
        <path d="M15 50H49Q55 51 55 58Q32 64 9 58Q9 51 15 50Z" />
        <path d="M11 56Q32 60 53 56" fill="none" opacity=".55" />
        <path d="M16 52H30" stroke="white" opacity=".5" />
      </g>
    </svg>
  )
}
