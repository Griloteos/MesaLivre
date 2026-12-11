/**
 * Tipagens Fundamentais do Motor de Jogos (Game Engine) - MesaLivre
 */

export interface PlayerInfo {
  id: string;
  nickname: string;
  avatarId: string;
  seatOrder: number; // 0, 1, 2...
  isHost?: boolean;
  isConnected?: boolean;
}

export interface GameOverResult {
  isOver: boolean;
  winnerId?: string | null; // string com o id do vencedor, ou null em caso de empate
  reason?: string; // ex: "4 em linha", "Mão vazia", "Empate por tabuleiro cheio"
}

export interface ActionValidationResult {
  valid: boolean;
  error?: string;
}

export interface ActionHistoryEntry<TAction> {
  turnNumber: number;
  playerId: string;
  action: TAction;
  timestamp: number;
}

/**
 * Contrato Universal que cada jogo da plataforma deve implementar.
 * Lógica pura e isomórfica (roda no navegador e no servidor).
 */
export interface GameDefinition<TState, TAction> {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly minPlayers: number;
  readonly maxPlayers: number;

  /**
   * Inicializa o estado de uma nova partida a partir da lista de jogadores.
   */
  init(players: PlayerInfo[], options?: Record<string, unknown>): TState;

  /**
   * Valida se uma ação é permitida no estado atual para o jogador especificado.
   */
  validateAction(
    state: TState,
    action: TAction,
    playerId: string
  ): ActionValidationResult;

  /**
   * Reducer puro: aplica a ação sobre o estado e produz o novo estado.
   * Não deve mutar o estado original.
   */
  reducer(state: TState, action: TAction, playerId: string): TState;

  /**
   * Avalia se a partida terminou (vitória ou empate).
   */
  checkGameOver(state: TState): GameOverResult;

  /**
   * Define opcionalmente se a ação executada avança o turno para o próximo jogador.
   * Se omitido, qualquer ação processada avança o turno automaticamente (padrão: true).
   */
  shouldAdvanceTurn?(state: TState, action: TAction, nextState: TState): boolean;

  /**
   * Projeta o estado seguro para um jogador específico, mascarando
   * informações secretas (como cartas da mão dos outros jogadores).
   */
  maskStateForPlayer(state: TState, playerId: string): Partial<TState>;
}

export type SessionStatus = "waiting" | "active" | "completed" | "abandoned";

export interface GameSessionState<TState, TAction> {
  sessionId: string;
  gameId: string;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  turnNumber: number;
  gameState: TState;
  status: SessionStatus;
  winnerId?: string | null;
  history: ActionHistoryEntry<TAction>[];
  createdAt: number;
  updatedAt: number;
}
