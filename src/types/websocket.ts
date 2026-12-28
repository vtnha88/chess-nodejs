import type { Square, Color } from "chess.js";

/** Accept only board coordinates from a1 to h8, not arbitrary strings. */
function isSquare(value: unknown): value is Square {
  return typeof value === 'string' && /^[a-h][1-8]$/.test(value)
}

/** Check the message type and required payload fields at runtime. This does not verify turn order or move legality. */
export function isClientMessage(
  value: unknown
): value is ClientMessage {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('type' in value)
  ) {
    return false
  }

  if (
    value.type === 'CREATE_ROOM' ||
    value.type === 'LEAVE_ROOM'
  ) {
    return true
  }

  if (
    !('payload' in value) ||
    typeof value.payload !== 'object' ||
    value.payload === null
  ) {
    return false
  }

  const payload = value.payload

  switch (value.type) {
    case 'JOIN_ROOM':
      return (
        'roomId' in payload &&
        typeof payload.roomId === 'string' &&
        payload.roomId.trim().length > 0
      )

    case 'MAKE_MOVE':
      return (
        'from' in payload &&
        'to' in payload &&
        isSquare(payload.from) &&
        isSquare(payload.to) &&
        (
          !('promotion' in payload) ||
          (
            typeof payload.promotion === 'string' &&
            ['q', 'r', 'b', 'n'].includes(payload.promotion)
          )
        )
      )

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
      promotion?: 'q' | 'r' | 'b' | 'n'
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
