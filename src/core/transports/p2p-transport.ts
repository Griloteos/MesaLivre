import { GameTransport, TransportStateCallback } from "./base";
import { GameSessionState, PlayerInfo } from "../engine/types";
import { GameSessionManager } from "../engine/session-manager";

export type P2PMessage<TAction = unknown, TState = unknown> =
  | { type: "JOIN_REQUEST"; player: PlayerInfo }
  | { type: "JOIN_ACCEPTED"; sessionState: GameSessionState<TState, TAction>; seatOrder: number }
  | { type: "JOIN_REJECTED"; reason: string }
  | { type: "DISPATCH_ACTION"; action: TAction; playerId: string }
  | { type: "SYNC_STATE"; sessionState: GameSessionState<TState, TAction> }
  | { type: "ACTION_ERROR"; error: string }
  | { type: "HEARTBEAT"; timestamp: number }
  | { type: "HEARTBEAT_ACK"; timestamp: number }
  | { type: "PLAYER_LEFT"; playerId: string };

export interface P2PTransportConfig<TState, TAction> {
  isHost: boolean;
  roomCode: string;
  currentPlayer: PlayerInfo;
  sessionManager?: GameSessionManager<TState, TAction>; // Presente no Host
}

/**
 * Transporte P2P para Rede Local (Wi-Fi) via WebRTC DataChannel.
 * No Host: processa e valida ações com o GameSessionManager e faz broadcast aos peers.
 * No Convidado (Peer): envia intenções de jogadas ao Host e reflete as atualizações de estado recebidas.
 */
export class P2PTransport<TState = unknown, TAction = unknown>
  implements GameTransport<TState, TAction>
{
  private isHost: boolean;
  private roomCode: string;
  private currentPlayer: PlayerInfo;
  private sessionManager?: GameSessionManager<TState, TAction>;

  private peerConnection?: RTCPeerConnection;
  private dataChannel?: RTCDataChannel;
  private isConnected: boolean = false;

  private stateCallbacks: Set<TransportStateCallback<TState, TAction>> =
    new Set();
  private disconnectCallbacks: Set<(playerId: string) => void> = new Set();
  private lastSessionState?: GameSessionState<TState, TAction>;

  constructor(config: P2PTransportConfig<TState, TAction>) {
    this.isHost = config.isHost;
    this.roomCode = config.roomCode;
    this.currentPlayer = config.currentPlayer;
    this.sessionManager = config.sessionManager;
  }

  public async connect(): Promise<void> {
    if (this.isHost && this.sessionManager) {
      // O Host se inscreve no SessionManager local
      this.lastSessionState = this.sessionManager.getSessionState();
      this.sessionManager.subscribe((newState) => {
        this.lastSessionState = newState;
        this.broadcastMessage({
          type: "SYNC_STATE",
          sessionState: newState,
        });
        this.emitState(newState);
      });
      this.isConnected = true;
    }
  }

  /**
   * Conecta um RTCDataChannel ativo estabelecido pelo handshake.
   */
  public attachDataChannel(channel: RTCDataChannel): void {
    this.dataChannel = channel;
    this.isConnected = true;

    this.dataChannel.onopen = () => {
      this.isConnected = true;
      if (!this.isHost) {
        // Envia pedido de entrada para o Host
        this.sendP2PMessage({
          type: "JOIN_REQUEST",
          player: this.currentPlayer,
        });
      }
    };

    this.dataChannel.onmessage = (event) => {
      try {
        const message: P2PMessage<TAction, TState> = JSON.parse(event.data);
        this.handleIncomingMessage(message);
      } catch (err) {
        console.error("Erro ao decodificar mensagem P2P:", err);
      }
    };

    this.dataChannel.onclose = () => {
      this.isConnected = false;
      this.disconnectCallbacks.forEach((cb) => cb("disconnected-peer"));
    };
  }

  /**
   * Trata mensagens que chegam pelo canal de dados P2P.
   */
  public handleIncomingMessage(message: P2PMessage<TAction, TState>): void {
    if (this.isHost && this.sessionManager) {
      // Lógica do Host (autoritativo)
      if (message.type === "DISPATCH_ACTION") {
        const result = this.sessionManager.dispatch(
          message.action,
          message.playerId
        );
        if (!result.success) {
          this.sendP2PMessage({
            type: "ACTION_ERROR",
            error: result.error || "Ação inválida.",
          });
        }
      } else if (message.type === "JOIN_REQUEST") {
        const state = this.sessionManager.getSessionState();
        this.sendP2PMessage({
          type: "JOIN_ACCEPTED",
          sessionState: state,
          seatOrder: state.players.length,
        });
      }
    } else {
      // Lógica do Convidado (Cliente)
      if (message.type === "SYNC_STATE" || message.type === "JOIN_ACCEPTED") {
        this.lastSessionState = message.sessionState;
        this.emitState(message.sessionState);
      } else if (message.type === "ACTION_ERROR") {
        console.warn("Ação recusada pelo Host:", message.error);
      }
    }
  }

  public async sendAction(
    action: TAction
  ): Promise<{ success: boolean; error?: string }> {
    if (this.isHost && this.sessionManager) {
      // Host joga diretamente na máquina de estado
      const result = this.sessionManager.dispatch(
        action,
        this.currentPlayer.id
      );
      return { success: result.success, error: result.error };
    }

    // Convidado envia a intenção para o Host via DataChannel
    if (!this.isConnected || !this.dataChannel) {
      return { success: false, error: "Sem conexão com o Host da rede local." };
    }

    this.sendP2PMessage({
      type: "DISPATCH_ACTION",
      action,
      playerId: this.currentPlayer.id,
    });

    return { success: true };
  }

  public onStateUpdate(
    callback: TransportStateCallback<TState, TAction>
  ): () => void {
    this.stateCallbacks.add(callback);
    if (this.lastSessionState) {
      callback(this.lastSessionState);
    }
    return () => {
      this.stateCallbacks.delete(callback);
    };
  }

  public onPlayerDisconnected(
    callback: (playerId: string) => void
  ): () => void {
    this.disconnectCallbacks.add(callback);
    return () => {
      this.disconnectCallbacks.delete(callback);
    };
  }

  public disconnect(): void {
    if (this.dataChannel) {
      this.dataChannel.close();
    }
    if (this.peerConnection) {
      this.peerConnection.close();
    }
    this.isConnected = false;
    this.stateCallbacks.clear();
    this.disconnectCallbacks.clear();
  }

  private sendP2PMessage(message: P2PMessage<TAction, TState>): void {
    if (
      this.dataChannel &&
      this.dataChannel.readyState === "open"
    ) {
      this.dataChannel.send(JSON.stringify(message));
    }
  }

  private broadcastMessage(message: P2PMessage<TAction, TState>): void {
    this.sendP2PMessage(message);
  }

  private emitState(state: GameSessionState<TState, TAction>): void {
    this.stateCallbacks.forEach((cb) => cb(state));
  }
}
