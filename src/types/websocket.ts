import type { Square, Color } from 'chess.js'
import { isPromotion, type Promotion } from '../common/chess'

/** Accept only board coordinates from a1 to h8, not arbitrary strings. */
function isSquare(value: unknown): value is Square {
  return typeof value === 'string' && /^[a-h][1-8]$/.test(value)
}

/** Narrow an unknown payload before inspecting its properties. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Validate the move format only; the chess engine decides legality. */
function isMovePayload(payload: unknown) {
  if (!isRecord(payload)) return false
  if (!isSquare(payload.from) || !isSquare(payload.to)) return false
  return !('promotion' in payload) || isPromotion(payload.promotion)
}

/** Check the payload required by each client message type. */
export function isClientMessage(value: unknown): value is ClientMessage {
  if (!isRecord(value)) return false
  const { type, payload } = value
  switch (type) {
    case 'CREATE_ROOM':
    case 'LEAVE_ROOM':
      return true
    case 'JOIN_ROOM':
      return isRecord(payload) && typeof payload.roomId === 'string' && payload.roomId.trim().length > 0
    case 'MAKE_MOVE':
      return isMovePayload(payload)
    default:
      return false
  }
}

export type ClientMessage =
  | {
    type: 'CREATE_ROOM'
  }
  | {
    type: 'JOIN_ROOM';
    payload: { roomId: string }
  }
  | {
    type: 'MAKE_MOVE'
    payload: {
      from: Square
      to: Square
      promotion?: Promotion
    }
  }
  | {
    type: 'LEAVE_ROOM'
  };

export type ServerMessage =
  | {
    type: 'CONNECTED'
    payload: {
      message: string
    }
  }
  | {
    type: 'ROOM_CREATED'
    payload: {
      roomId: string
      color: Color
    }
  }
  | {
    type: 'ROOM_JOINED'
    payload: {
      roomId: string
      color: Color
    }
  }
  | {
    type: 'GAME_STARTED'
    payload: {
      roomId: string
      turn: Color
    }
  }
  | {
    type: 'GAME_UPDATED'
    payload: {
      moves: string[]
      turn: Color
    }
  }
  | {
    type: 'ERROR'
    payload: {
      message: string
    }
  }
