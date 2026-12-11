export type TreasureCardType =
  | "dragon"
  | "chest"
  | "ring"
  | "candelabrum"
  | "ball"
  | "car"
  | "doll"
  | "spider";

export interface TreasureCard {
  id: string;
  type: TreasureCardType;
  gridIndex: number; // 0 a 47 (grade 6 colunas x 8 linhas)
  collectedBy: string | null; // playerId, "spider_removed", ou null se ainda na mesa
}

// Requisitos de quantidade para formar 1 conjunto de cada item
export const ITEM_SET_REQUIREMENTS: Record<TreasureCardType, number> = {
  ring: 1, // Anel precisa de apenas 1 para o conjunto
  ball: 2,
  car: 2,
  doll: 2,
  candelabrum: 3,
  chest: 4,
  dragon: 1, // Dragão é coletado em cadeia
  spider: 999, // Aranha nunca é coletada (sai do jogo ao ser encontrada)
};

export const TOTAL_CARDS_COMPOSITION: Record<TreasureCardType, number> = {
  dragon: 11,
  chest: 8,
  ring: 8,
  candelabrum: 6,
  ball: 4,
  car: 4,
  doll: 4,
  spider: 3,
};

export type TurnStatus = "normal" | "dragon_chain" | "busted";

export interface TesouroDoDragaoState {
  // As 48 cartas da grade
  cards: TreasureCard[];
  // IDs das cartas viradas para cima no turno atual
  revealedCardIds: string[];
  // Modo atual do turno do jogador ativo
  turnStatus: TurnStatus;
  // Motivo do bust (erro): "spider", "mismatch", ou null
  bustReason: "spider" | "mismatch" | null;
  // Informações da divergência quando erra o item
  mismatchInfo?: {
    firstType: TreasureCardType;
    secondType: TreasureCardType;
  } | null;
  // Dados da penalidade de aranha
  spiderVictimPlayerId?: string | null;
  cardsLostToSpider?: number;
  // Registro de cartas coletadas por cada jogador: { [playerId]: cardId[] }
  collectedCards: Record<string, string[]>;
  // Se o jogo acabou
  isFinished: boolean;
  // IDs dos vencedores (suporte a vitória compartilhada em caso de empate)
  winnerIds: string[];
  moveCount: number;
}

export type TesouroDoDragaoAction =
  | {
      type: "REVEAL_CARD";
      cardId: string;
    }
  | {
      type: "COLLECT_AND_PASS";
    }
  | {
      type: "DISMISS_BUST"; // Jogador reconhece o erro e passa a vez sem aguardar o timer completo
    };
