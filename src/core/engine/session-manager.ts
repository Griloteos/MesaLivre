import {
  GameDefinition,
  GameSessionState,
  PlayerInfo,
  ActionValidationResult,
  GameOverResult,
} from "./types";
import { TurnMachine } from "./turn-machine";

export type StateListener<TState, TAction> = (
  session: GameSessionState<TState, TAction>
) => void;

export class GameSessionManager<TState, TAction> {
  private definition: GameDefinition<TState, TAction>;
  private sessionState: GameSessionState<TState, TAction>;
  private turnMachine: TurnMachine;
  private listeners: Set<StateListener<TState, TAction>> = new Set();

  constructor(
    definition: GameDefinition<TState, TAction>,
    players: PlayerInfo[],
    sessionId?: string,
    options?: Record<string, unknown>
  ) {
    if (players.length < definition.minPlayers) {
      throw new Error(
        `O jogo ${definition.name} requer no mínimo ${definition.minPlayers} jogadores (fornecidos: ${players.length}).`
      );
    }
    if (players.length > definition.maxPlayers) {
      throw new Error(
        `O jogo ${definition.name} suporta no máximo ${definition.maxPlayers} jogadores (fornecidos: ${players.length}).`
      );
    }

    this.definition = definition;
    this.turnMachine = new TurnMachine(players, 0);

    const initialGameState = definition.init(players, options);
    const now = Date.now();

    this.sessionState = {
      sessionId: sessionId || this.generateSessionId(),
      gameId: definition.id,
      players: this.turnMachine.getPlayers(),
      currentTurnPlayerId: this.turnMachine.getCurrentPlayerId(),
      turnNumber: 1,
      gameState: initialGameState,
      status: "active",
      winnerId: null,
      history: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Processa uma ação disparada por um jogador.
   * Valida turno, regras do jogo, reduz o estado e verifica vitória.
   */
  public dispatch(
    action: TAction,
    playerId: string
  ): { success: boolean; error?: string; gameOver?: GameOverResult } {
    // 1. Verifica se a partida está ativa
    if (this.sessionState.status !== "active") {
      return {
        success: false,
        error: "A partida não está ativa no momento.",
      };
    }

    // 2. Valida se é o turno do jogador
    if (!this.turnMachine.isPlayerTurn(playerId)) {
      return {
        success: false,
        error: `Não é a vez do jogador ${playerId}. A vez é de ${this.sessionState.currentTurnPlayerId}.`,
      };
    }

    // 3. Valida a ação pelas regras do jogo
    const validation: ActionValidationResult = this.definition.validateAction(
      this.sessionState.gameState,
      action,
      playerId
    );

    if (!validation.valid) {
      return {
        success: false,
        error: validation.error || "Ação inválida de acordo com as regras do jogo.",
      };
    }

    // 4. Aplica o reducer puro para gerar o novo estado
    const nextGameState = this.definition.reducer(
      this.sessionState.gameState,
      action,
      playerId
    );

    // 5. Registra no histórico
    const historyEntry = {
      turnNumber: this.sessionState.turnNumber,
      playerId,
      action,
      timestamp: Date.now(),
    };

    // 6. Verifica condição de fim de jogo
    const gameOver = this.definition.checkGameOver(nextGameState);

    if (gameOver.isOver) {
      this.sessionState = {
        ...this.sessionState,
        gameState: nextGameState,
        status: "completed",
        winnerId: gameOver.winnerId ?? null,
        history: [...this.sessionState.history, historyEntry],
        updatedAt: Date.now(),
      };
      this.notifyListeners();
      return { success: true, gameOver };
    }

    // 7. Avança o turno para o próximo jogador (se o jogo/ação determinar)
    const shouldAdvance = this.definition.shouldAdvanceTurn
      ? this.definition.shouldAdvanceTurn(
          this.sessionState.gameState,
          action,
          nextGameState
        )
      : true;

    const nextPlayer = shouldAdvance
      ? this.turnMachine.nextTurn()
      : this.turnMachine.getCurrentPlayer();
    const nextTurnNumber = shouldAdvance
      ? this.sessionState.turnNumber + 1
      : this.sessionState.turnNumber;

    this.sessionState = {
      ...this.sessionState,
      gameState: nextGameState,
      currentTurnPlayerId: nextPlayer.id,
      turnNumber: nextTurnNumber,
      history: [...this.sessionState.history, historyEntry],
      updatedAt: Date.now(),
    };

    this.notifyListeners();
    return { success: true };
  }

  /**
   * Retorna o estado completo da sessão.
   */
  public getSessionState(): GameSessionState<TState, TAction> {
    return { ...this.sessionState };
  }

  /**
   * Retorna o estado seguro projetado para um jogador específico,
   * ocultando informações secretas de adversários (state masking).
   */
  public getMaskedStateForPlayer(
    playerId: string
  ): Omit<GameSessionState<TState, TAction>, "gameState"> & {
    gameState: Partial<TState>;
  } {
    const maskedGameState = this.definition.maskStateForPlayer(
      this.sessionState.gameState,
      playerId
    );

    return {
      ...this.sessionState,
      gameState: maskedGameState,
    };
  }

  /**
   * Permite que UI ou adaptadores de rede se inscrevam em alterações de estado.
   */
  public subscribe(
    listener: StateListener<TState, TAction>
  ): () => void {
    this.listeners.add(listener);
    // Notifica imediatamente com o estado atual
    listener(this.sessionState);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const state = this.getSessionState();
    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error("Erro no listener de sessão:", err);
      }
    });
  }

  private generateSessionId(): string {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return "session-" + Math.random().toString(36).substring(2, 10);
  }
}
