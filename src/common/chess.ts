export const promotionChoices = ['q', 'r', 'b', 'n'] as const
export type Promotion = typeof promotionChoices[number]

/** Accept only pieces offered by the board's pawn promotion menu. */
export function isPromotion(value: unknown): value is Promotion {
  return promotionChoices.some(piece => piece === value)
}
