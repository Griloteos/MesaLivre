import {
  NhacNhacState,
  GobblerPiece,
  PieceSize,
  PlayerColor,
  PIECE_SIZE_VALUE,
} from "./types";

/**
 * 8 combinações de vitória (linhas, colunas e diagonais) em grade 3x3:
 * 0 1 2
 * 3 4 5
 * 6 7 8
 */
export const NHAC_WIN_COMBINATIONS: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/**
 * Retorna a peça superior visível de uma pilha na casa (ou null se vazia)
 */
export function getTopPiece(stack: GobblerPiece[]): GobblerPiece | null {
  if (!stack || stack.length === 0) return null;
  return stack[stack.length - 1];
}

/**
 * Verifica se existe uma linha de 3 peças visíveis de um jogador (ou de qualquer jogador)
 */
export function checkVisibleLine(
  board: GobblerPiece[][],
  targetPlayerId?: string
): { hasWon: boolean; line: [number, number, number] | null; winnerId: string | null } {
  for (const [a, b, c] of NHAC_WIN_COMBINATIONS) {
    const pieceA = getTopPiece(board[a]);
    const pieceB = getTopPiece(board[b]);
    const pieceC = getTopPiece(board[c]);

    if (
      pieceA &&
      pieceB &&
      pieceC &&
      pieceA.playerId === pieceB.playerId &&
      pieceB.playerId === pieceC.playerId
    ) {
      if (!targetPlayerId || pieceA.playerId === targetPlayerId) {
        return { hasWon: true, line: [a, b, c], winnerId: pieceA.playerId };
      }
    }
  }
  return { hasWon: false, line: null, winnerId: null };
}

/**
 * Cria a reserva inicial com 6 peças para cada jogador (2P, 2M, 2G)
 */
export function createPlayerReserve(playerId: string, color: PlayerColor): GobblerPiece[] {
  const pieces: GobblerPiece[] = [];
  const sizes: PieceSize[] = ["small", "small", "medium", "medium", "large", "large"];

  sizes.forEach((size, idx) => {
    pieces.push({
      id: `${playerId}_${color}_${size}_${idx}`,
      playerId,
      color,
      size,
    });
  });

  return pieces;
}

/**
 * Estado inicial de uma partida de Nhac Nhac
 */
export function createInitialNhacNhacState(
  p1Id: string,
  p2Id: string
): NhacNhacState {
  return {
    board: Array.from({ length: 9 }, () => []),
    reserve: {
      [p1Id]: createPlayerReserve(p1Id, "blue"),
      [p2Id]: createPlayerReserve(p2Id, "orange"),
    },
    revealedOpponentWin: null,
    winningLine: null,
    winnerId: null,
    moveCount: 0,
  };
}

/**
 * Validação de jogadas
 */
export function canPlaceOnCell(piece: GobblerPiece, stack: GobblerPiece[]): boolean {
  if (stack.length === 0) return true;
  const top = getTopPiece(stack)!;
  return PIECE_SIZE_VALUE[piece.size] > PIECE_SIZE_VALUE[top.size];
}

/**
 * Executa o movimento ou colocação de peça com a regra estrita de revelação
 */
export function executeNhacNhacMove(
  state: NhacNhacState,
  source: "reserve" | "board",
  toIndex: number,
  playerId: string,
  pieceId?: string,
  fromIndex?: number
): { nextState: NhacNhacState; error?: string } {
  // Clona o tabuleiro e a reserva
  const newBoard = state.board.map((cell) => [...cell]);
  const newReserve = {
    ...state.reserve,
    [playerId]: [...(state.reserve[playerId] || [])],
  };

  let piece: GobblerPiece;

  // 1. Se veio do tabuleiro, retira da posição original
  if (source === "board") {
    if (fromIndex === undefined || fromIndex < 0 || fromIndex > 8) {
      return { nextState: state, error: "Posição de origem inválida." };
    }
    if (fromIndex === toIndex) {
      return { nextState: state, error: "Você deve mover a peça para uma casa diferente." };
    }
    const stack = newBoard[fromIndex];
    if (stack.length === 0) {
      return { nextState: state, error: "A casa de origem está vazia." };
    }
    const top = getTopPiece(stack);
    if (!top || top.playerId !== playerId) {
      return { nextState: state, error: "Você só pode mover peças suas que estejam no topo." };
    }

    piece = stack.pop()!; // Levanta a peça do tabuleiro

    // REGRA CONFIRMADA: Ao levantar uma peça, se expuser uma linha de 3 do adversário, derrota imediata!
    const opponentId = Object.keys(state.reserve).find((id) => id !== playerId);
    if (opponentId) {
      const opponentCheck = checkVisibleLine(newBoard, opponentId);
      if (opponentCheck.hasWon && opponentCheck.line) {
        // Coloca a peça no destino provisório para registro do estado final
        newBoard[toIndex].push(piece);

        return {
          nextState: {
            ...state,
            board: newBoard,
            revealedOpponentWin: {
              line: opponentCheck.line,
              opponentId,
            },
            winningLine: opponentCheck.line,
            winnerId: opponentId,
            moveCount: state.moveCount + 1,
          },
        };
      }
    }
  } else {
    // Veio da reserva
    const foundIndex = newReserve[playerId]?.findIndex((p) => p.id === pieceId) ?? -1;
    if (foundIndex === -1) {
      return { nextState: state, error: "Peça não encontrada na reserva." };
    }
    piece = newReserve[playerId].splice(foundIndex, 1)[0];
  }

  // 2. Valida se a peça pode cobrir a casa destino
  const destStack = newBoard[toIndex];
  if (!canPlaceOnCell(piece, destStack)) {
    return {
      nextState: state,
      error: "Uma peça só pode cobrir casas vazias ou peças de tamanho menor.",
    };
  }

  // 3. Coloca a peça no destino
  destStack.push(piece);

  // 4. Verifica vitória normal
  const winCheck = checkVisibleLine(newBoard);

  return {
    nextState: {
      ...state,
      board: newBoard,
      reserve: newReserve,
      winningLine: winCheck.line,
      winnerId: winCheck.winnerId,
      moveCount: state.moveCount + 1,
    },
  };
}
