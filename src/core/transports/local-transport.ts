import { GameTransport, TransportStateCallback } from "./base";
import { GameSessionManager } from "../engine/session-manager";
import { GameSessionState } from "../engine/types";

/**
 * Transporte Local (Em Memória).
 * Usado na Modalidade A: Dispositivo Compartilhado (Pass & Play).
 * Executa 100% offline no navegador, sem latência de rede.
 */
export class LocalTransport<TState, TAction>
  implements GameTransport<TState, TAction>
{
  private sessionManager: GameSessionManager<TState, TAction>;
  private unsubscribe?: () => void;
  private stateCallbacks: Set<TransportStateCallback<TState, TAction>> =
    new Set();

  constructor(sessionManager: GameSessionManager<TState, TAction>) {
    this.sessionManager = sessionManager;
  }

  public async connect(): Promise<void> {
    this.unsubscribe = this.sessionManager.subscribe((sessionState) => {
      this.stateCallbacks.forEach((cb) => cb(sessionState));
    });
  }

  public async sendAction(
    action: TAction,
    overridePlayerId?: string
  ): Promise<{ success: boolean; error?: string }> {
    // No modo local compartilhado, a ação é executada pelo jogador ativo atual
    const currentState = this.sessionManager.getSessionState();
    const playerId = overridePlayerId || currentState.currentTurnPlayerId;

    const result = this.sessionManager.dispatch(action, playerId);
    return {
      success: result.success,
      error: result.error,
    };
  }

  public onStateUpdate(
    callback: TransportStateCallback<TState, TAction>
  ): () => void {
    this.stateCallbacks.add(callback);
    // Emite o estado atual imediatamente
    callback(this.sessionManager.getSessionState());

    return () => {
      this.stateCallbacks.delete(callback);
    };
  }

  public disconnect(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    this.stateCallbacks.clear();
  }
}
