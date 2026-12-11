import { describe, it, expect } from "vitest";
import { NhacNhacDefinition } from "../../src/core/games/nhac-nhac/definition";
import {
  createInitialNhacNhacState,
  executeNhacNhacMove,
  canPlaceOnCell,
  getTopPiece,
} from "../../src/core/games/nhac-nhac/rules";
import { GobblerPiece } from "../../src/core/games/nhac-nhac/types";

describe("Nhac Nhac (Gobblet Gobblers) — Motor de Regras", () => {
  const definition = new NhacNhacDefinition();
  const p1 = "p1_blue";
  const p2 = "p2_orange";

  it("deve inicializar com 6 peças para cada jogador e tabuleiro 3x3 vazio", () => {
    const state = definition.init([{ id: p1 }, { id: p2 }]);
    expect(state.board.length).toBe(9);
    state.board.forEach((stack) => expect(stack.length).toBe(0));

    expect(state.reserve[p1].length).toBe(6);
    expect(state.reserve[p2].length).toBe(6);

    const p1Sizes = state.reserve[p1].map((p) => p.size);
    expect(p1Sizes.filter((s) => s === "small").length).toBe(2);
    expect(p1Sizes.filter((s) => s === "medium").length).toBe(2);
    expect(p1Sizes.filter((s) => s === "large").length).toBe(2);
  });

  it("deve permitir que peça maior cubra peça menor (engolir / devorar)", () => {
    const smallPiece: GobblerPiece = { id: "s1", playerId: p1, color: "blue", size: "small" };
    const mediumPiece: GobblerPiece = { id: "m1", playerId: p2, color: "orange", size: "medium" };
    const largePiece: GobblerPiece = { id: "l1", playerId: p1, color: "blue", size: "large" };

    // Média cobre pequena: permitido
    expect(canPlaceOnCell(mediumPiece, [smallPiece])).toBe(true);
    // Grande cobre média: permitido
    expect(canPlaceOnCell(largePiece, [smallPiece, mediumPiece])).toBe(true);

    // Pequena NÃO pode cobrir média ou grande
    expect(canPlaceOnCell(smallPiece, [mediumPiece])).toBe(false);
    expect(canPlaceOnCell(smallPiece, [largePiece])).toBe(false);
    // Peça de mesmo tamanho NÃO pode cobrir outra igual
    expect(canPlaceOnCell(mediumPiece, [mediumPiece])).toBe(false);
  });

  it("deve validar e processar jogada vinda da reserva com ação MAKE_MOVE", () => {
    let state = definition.init([{ id: p1 }, { id: p2 }]);
    const piece = state.reserve[p1][0];

    // Valida a jogada
    const validation = definition.validateAction(
      state,
      { type: "MAKE_MOVE", source: "reserve", pieceId: piece.id, toIndex: 0 },
      p1
    );
    expect(validation.valid).toBe(true);

    // Executa a jogada
    state = definition.reducer(
      state,
      { type: "MAKE_MOVE", source: "reserve", pieceId: piece.id, toIndex: 0 },
      p1
    );

    expect(getTopPiece(state.board[0])?.id).toBe(piece.id);
    expect(state.reserve[p1].length).toBe(5);
  });

  it("deve detectar vitória normal ao alinhar 3 peças visíveis", () => {
    let state = createInitialNhacNhacState(p1, p2);

    // P1 joga 2 peças grandes na linha superior (casas 0, 1)
    state.board[0].push({ id: "1", playerId: p1, color: "blue", size: "large" });
    state.board[1].push({ id: "2", playerId: p1, color: "blue", size: "large" });

    // P1 joga a terceira na casa 2
    const p3: GobblerPiece = { id: "3", playerId: p1, color: "blue", size: "large" };
    state.reserve[p1].push(p3);

    const { nextState } = executeNhacNhacMove(state, "reserve", 2, p1, p3.id);

    expect(nextState.winnerId).toBe(p1);
    expect(nextState.winningLine).toEqual([0, 1, 2]);

    const gameOver = definition.checkGameOver(nextState);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe(p1);
  });

  it("REGRA CRÍTICA: deve declarar derrota imediata se ao mover uma peça for revelada uma linha do adversário", () => {
    let state = createInitialNhacNhacState(p1, p2);

    // Configuração do cenário:
    // P2 (adversário) tem peças nas casas 0 e 1 visíveis.
    // Na casa 2, P2 tem uma peça pequena no fundo, mas P1 (azul) tem uma peça grande POR CIMA cobrindo!
    const p2PieceAt0: GobblerPiece = { id: "p2_1", playerId: p2, color: "orange", size: "large" };
    const p2PieceAt1: GobblerPiece = { id: "p2_2", playerId: p2, color: "orange", size: "large" };
    const p2PieceAt2Hidden: GobblerPiece = { id: "p2_3", playerId: p2, color: "orange", size: "small" };
    const p1PieceAt2Top: GobblerPiece = { id: "p1_top", playerId: p1, color: "blue", size: "large" };

    state.board[0] = [p2PieceAt0];
    state.board[1] = [p2PieceAt1];
    state.board[2] = [p2PieceAt2Hidden, p1PieceAt2Top]; // P1 cobriu a peça de P2

    // Neste momento, P2 NÃO tem linha formada porque na casa 2 a peça visível é de P1
    expect(getTopPiece(state.board[2])?.playerId).toBe(p1);

    // Agora é a vez de P1. P1 resolve mover sua peça da casa 2 para a casa 4:
    const { nextState } = executeNhacNhacMove(state, "board", 4, p1, undefined, 2);

    // Ao retirar a peça de P1 da casa 2, a peça de P2 que estava escondida é revelada,
    // completando a linha [0, 1, 2] do adversário!
    // P1 perde imediatamente e o vencedor é P2!
    expect(nextState.revealedOpponentWin).not.toBeNull();
    expect(nextState.revealedOpponentWin?.opponentId).toBe(p2);
    expect(nextState.revealedOpponentWin?.line).toEqual([0, 1, 2]);
    expect(nextState.winnerId).toBe(p2);

    const gameOver = definition.checkGameOver(nextState);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe(p2);
  });
});
