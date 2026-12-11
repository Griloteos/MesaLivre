export type RummikubColor = 'blue' | 'red' | 'yellow' | 'black' | 'joker';

export interface RummikubPiece {
  id: string;
  color: RummikubColor;
  number?: number; // undefined for jokers
  origin: 'reserve' | 'rack' | 'table';
  rackId?: string; // playerId when in rack
  tableGroup?: string; // group identifier when on table
}

export interface RummikubGroup {
  id: string;
  type: 'group' | 'sequence';
  pieces: string[]; // piece IDs
  jokerIndices: number[]; // indices where jokers are used
}

export interface RummikubState {
  pieces: RummikubPiece[];
  racks: Record<string, string[]>; // playerId -> piece IDs
  reserveCount: number;
  groups: RummikubGroup[];
  table: string[][]; // Array of piece IDs representing table layout
  currentTurnPlayerId: string;
  turnNumber: number;
  roundNumber: number;
  openingComplete: boolean;
  roundOpenings: Record<string, boolean>; // playerId ->是否 já abriu a rodada
  lastMoveType?: 'draw' | 'play' | 'pass';
  lastMoveData?: {
    pieceId?: string;
    groupIds?: string[];
    tablePosition?: { groupId: string; index: number };
  };
  winnerId: string | null;
  isFinished: boolean;
  moveCount: number;
}

export type RummikubAction =
  | {
      type: 'DRAW_FROM_RESERVE';
    }
  | {
      type: 'TAKE_FROM_TABLE';
      pieceId: string;
      groupId: string;
    }
  | {
      type: 'PLAY_PIECES';
      pieceIds: string[];
      tablePosition?: { groupId: string; index: number };
    }
  | {
      type: 'SPLIT_TABLE';
      groupId: string;
      splitIndex: number;
    }
  | {
      type: 'PASS_TURN';
    };
