import { PlayerInfo, GameSessionState } from "../engine/types";

export type TransportStateCallback<TState, TAction> = (
  session: GameSessionState<TState, TAction>
) => void;

export type TransportEventCallback<TData = unknown> = (data: TData) => void;

/**
 * Interface Universal de Transporte.
 * Isola a comunicação de rede das regras e da UI do jogo.
 */
export interface GameTransport<TState = unknown, TAction = unknown> {
  /**
   * Conecta o transporte (estabelece canal local, WebRTC ou WebSocket).
   */
  connect(): Promise<void>;

  /**
   * Envia uma ação do jogador para processamento.
   */
  sendAction(action: TAction): Promise<{ success: boolean; error?: string }>;

  /**
   * Registra um listener para atualizações do estado da partida.
   */
  onStateUpdate(
    callback: TransportStateCallback<TState, TAction>
  ): () => void;

  /**
   * Listener para evento de desconexão de outro jogador.
   */
  onPlayerDisconnected?(callback: (playerId: string) => void): () => void;

  /**
   * Desconecta o transporte e limpa recursos.
   */
  disconnect(): void;
}
