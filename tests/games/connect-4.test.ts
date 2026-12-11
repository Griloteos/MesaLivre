import { describe, it, expect } from "vitest";
import { Connect4Definition } from "../../src/core/games/connect-4/definition";
import {
  createEmptyBoard,
  getLowestEmptyRow,
  checkWin,
  isBoardFull,
} from "../../src/core/games/connect-4/rules";
import { PlayerInfo } from "../../src/core/engine/types";

const PLAYERS: PlayerInfo[] = [
  { id: "p1", nickname: "Jogador 1", avatarId: "fox", seatOrder: 0 },
  { id: "p2", nickname: "Jogador 2", avatarId: "panda", seatOrder: 1 },
];

describe("Connect 4 — Regras e Mecânica Pura", () => {
  it("deve inicializar com tabuleiro 6x7 totalmente vazio", () => {
    const state = Connect4Definition.init(PLAYERS);
    expect(state.board.length).toBe(6);
    expect(state.board[0].length).toBe(7);
    expect(state.moveCount).toBe(0);
    expect(state.winningCells).toBeNull();
  });

  it("deve aplicar a gravidade corretamente (cair na linha mais baixa)", () => {
    let board = createEmptyBoard();
    expect(getLowestEmptyRow(board, 3)).toBe(5); // Linha 5 é a base

    board[5][3] = "p1";
    expect(getLowestEmptyRow(board, 3)).toBe(4); // Próxima ficha empilha na 4
  });

  it("deve rejeitar jogada em coluna já cheia", () => {
    let state = Connect4Definition.init(PLAYERS);

    // Preenche a coluna 0 com 6 fichas
    for (let i = 0; i < 6; i++) {
      state = Connect4Definition.reducer(
        state,
        { type: "DROP_TOKEN", column: 0 },
        i % 2 === 0 ? "p1" : "p2"
      );
    }

    // A 7ª jogada na mesma coluna deve ser rejeitada
    const validation = Connect4Definition.validateAction(
      state,
      { type: "DROP_TOKEN", column: 0 },
      "p1"
    );

    expect(validation.valid).toBe(false);
    expect(validation.error).toContain("Esta coluna já está cheia!");
  });

  it("deve detectar vitória horizontal de 4 peças", () => {
    let state = Connect4Definition.init(PLAYERS);

    // p1 joga nas colunas 0, 1, 2, 3 na linha 5
    // p2 joga nas colunas 0, 1, 2 na linha 4
    for (let c = 0; c < 3; c++) {
      state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: c }, "p1");
      state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: c }, "p2");
    }
    // 4ª peça de p1 na coluna 3
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 3 }, "p1");

    const gameOver = Connect4Definition.checkGameOver(state);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe("p1");
    expect(state.winningCells?.length).toBe(4);
  });

  it("deve detectar vitória vertical de 4 peças", () => {
    let state = Connect4Definition.init(PLAYERS);

    // p1 joga na coluna 4, p2 joga na coluna 5 alternadamente
    for (let i = 0; i < 3; i++) {
      state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 4 }, "p1");
      state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 5 }, "p2");
    }
    // 4ª peça vertical de p1
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 4 }, "p1");

    const gameOver = Connect4Definition.checkGameOver(state);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe("p1");
  });

  it("deve detectar vitória diagonal crescente", () => {
    let state = Connect4Definition.init(PLAYERS);
    // Configura uma diagonal de p1 em (5,0), (4,1), (3,2), (2,3)
    // Monta o suporte necessário com p2 e p1
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 0 }, "p1"); // (5,0) - p1

    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 1 }, "p2"); // (5,1)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 1 }, "p1"); // (4,1) - p1

    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 2 }, "p2"); // (5,2)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 2 }, "p2"); // (4,2)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 2 }, "p1"); // (3,2) - p1

    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 3 }, "p2"); // (5,3)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 3 }, "p2"); // (4,3)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 3 }, "p2"); // (3,3)
    state = Connect4Definition.reducer(state, { type: "DROP_TOKEN", column: 3 }, "p1"); // (2,3) - p1

    const gameOver = Connect4Definition.checkGameOver(state);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe("p1");
  });
});
