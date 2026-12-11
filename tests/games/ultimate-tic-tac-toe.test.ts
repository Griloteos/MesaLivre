import { describe, it, expect } from "vitest";
import { UltimateTicTacToeDefinition } from "../../src/core/games/ultimate-tic-tac-toe/definition";
import {
  createInitialUTTTState,
  executeMove,
  isValidMove,
  check3x3Winner,
} from "../../src/core/games/ultimate-tic-tac-toe/rules";

describe("Ultimate Tic Tac Toe — Motor de Regras", () => {
  const definition = new UltimateTicTacToeDefinition();
  const mockPlayers = [{ id: "p1" }, { id: "p2" }];

  it("deve inicializar com 9 minitabuleiros vazios e primeiro lance livre", () => {
    const state = definition.init(mockPlayers);
    expect(state.boards.length).toBe(9);
    state.boards.forEach((b) => {
      expect(b.length).toBe(9);
      expect(b.every((c) => c === null)).toBe(true);
    });
    expect(state.miniBoardStatus.every((s) => s === null)).toBe(true);
    expect(state.activeBoardIndex).toBe(null);
    expect(state.moveCount).toBe(0);
  });

  it("deve direcionar o próximo jogador para o minitabuleiro correspondente à célula jogada", () => {
    let state = createInitialUTTTState();

    // Jogador 1 joga no minitabuleiro 0, casa 4 (centro)
    const validation = isValidMove(state, 0, 4);
    expect(validation.valid).toBe(true);

    state = executeMove(state, 0, 4, "X", "p1");

    // O próximo jogador DEVE ser direcionado para o minitabuleiro 4
    expect(state.activeBoardIndex).toBe(4);
    expect(state.boards[0][4]).toBe("X");

    // Jogada fora do minitabuleiro 4 deve ser bloqueada
    const invalidMove = isValidMove(state, 0, 1);
    expect(invalidMove.valid).toBe(false);
    expect(invalidMove.reason).toContain("#5"); // board 4 é o #5 no rótulo amigável
  });

  it("deve conceder escolha livre (free move) quando o minitabuleiro de destino já estiver encerrado", () => {
    let state = createInitialUTTTState();

    // Forçamos a vitória do minitabuleiro 2 por X
    state.miniBoardStatus[2] = "X";

    // Jogador joga em qualquer minitabuleiro aberto apontando para a casa 2
    state = executeMove(state, 0, 2, "O", "p2");

    // Como o minitabuleiro 2 já está resolvido, activeBoardIndex deve ser null (livre)
    expect(state.activeBoardIndex).toBe(null);
  });

  it("deve registrar vitória de minitabuleiro e impedir novas jogadas nele", () => {
    let state = createInitialUTTTState();

    // Simula X fazendo uma linha no minitabuleiro 0 (casas 0, 1, 2)
    state = executeMove(state, 0, 0, "X", "p1");
    state = executeMove(state, 0, 1, "X", "p1");
    state = executeMove(state, 0, 2, "X", "p1");

    expect(state.miniBoardStatus[0]).toBe("X");

    // Tentar jogar no minitabuleiro 0 agora deve falhar
    const moveInWonBoard = isValidMove(state, 0, 5);
    expect(moveInWonBoard.valid).toBe(false);
    expect(moveInWonBoard.reason).toContain("encerrado");
  });

  it("deve detectar vitória global quando 3 minitabuleiros formam uma linha", () => {
    let state = createInitialUTTTState();

    // Conquista minitabuleiros 0, 1 e 2 (linha superior global)
    state.miniBoardStatus[0] = "X";
    state.miniBoardStatus[1] = "X";
    state.miniBoardStatus[2] = "X";

    const gameOver = definition.checkGameOver(state);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe("p1");
  });

  it("deve detectar vitória global em diagonal", () => {
    let state = createInitialUTTTState();

    // Conquista minitabuleiros 0, 4 e 8 (diagonal principal)
    state.miniBoardStatus[0] = "O";
    state.miniBoardStatus[4] = "O";
    state.miniBoardStatus[8] = "O";

    const gameOver = definition.checkGameOver(state);
    expect(gameOver.isOver).toBe(true);
    expect(gameOver.winnerId).toBe("p2");
  });
});
