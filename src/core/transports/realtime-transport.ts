import { GameTransport, TransportStatus } from "./base";
import { GameSessionState, PlayerInfo } from "../engine/types";
import { getSupabaseBrowserClient, RealtimeChannelLike } from "@/lib/supabase/client";

export interface RealtimeTransportConfig {
  roomId: string;
  playerId: string;
  isHost: boolean;
  onPlayerJoin?: (player: PlayerInfo) => void;
  onPlayerLeave?: (playerId: string) => void;
  onConnectionChange?: (status: TransportStatus) => void;
}

export interface RealtimeMessage<T = any> {
  type: "ACTION_REQUEST" | "STATE_SYNC" | "PLAYER_PING" | "ROOM_EVENT";
  senderId: string;
  payload: T;
  timestamp: number;
}

/**
 * Transporte para partidas Online pela Internet utilizando Supabase Realtime Channels
 */
export class RealtimeTransport<TState = any, TAction = any>
  implements GameTransport<TState, TAction>
{
  public status: TransportStatus = "disconnected";
  private channel: RealtimeChannelLike | null = null;
  private stateUpdateCallbacks: ((state: GameSessionState<TState, TAction>) => void)[] = [];
  private actionReceivedCallbacks: ((action: TAction, playerId: string) => void)[] = [];
  private playerJoinCallbacks: ((player: PlayerInfo) => void)[] = [];
  private playerLeaveCallbacks: ((playerId: string) => void)[] = [];
  private presenceState: Record<string, any> = {};

  private config: RealtimeTransportConfig;
  private latestState: GameSessionState<TState, TAction> | null = null;
  private isConnected = false;

  constructor(config: RealtimeTransportConfig) {
    this.config = config;
    if (config.onPlayerJoin) this.playerJoinCallbacks.push(config.onPlayerJoin);
    if (config.onPlayerLeave) this.playerLeaveCallbacks.push(config.onPlayerLeave);
  }

  public async connect(): Promise<void> {
    this.setStatus("connecting");

    try {
      const supabase = getSupabaseBrowserClient();
      const channelName = `game_room:${this.config.roomId}`;

      this.channel = supabase.channel(channelName, {
        config: {
          broadcast: { self: false, ack: true },
          presence: { key: this.config.playerId },
        },
      });

      // 1. Ouvir Broadcast de Ações dos Jogadores
      this.channel.on(
        "broadcast",
        { event: "game_action" },
        ({ payload }: { payload: RealtimeMessage<TAction> }) => {
          if (payload && payload.senderId !== this.config.playerId) {
            this.actionReceivedCallbacks.forEach((cb) =>
              cb(payload.payload, payload.senderId)
            );
          }
        }
      );

      // 2. Ouvir Broadcast de Sincronização do Estado Oficial (Server/Host)
      this.channel.on(
        "broadcast",
        { event: "state_sync" },
        ({ payload }: { payload: RealtimeMessage<GameSessionState<TState, TAction>> }) => {
          if (payload && payload.payload) {
            this.latestState = payload.payload;
            this.stateUpdateCallbacks.forEach((cb) => cb(payload.payload));
          }
        }
      );

      // 3. Ouvir Eventos de Presença (Entrada, Saída e Reconexão)
      this.channel
        .on("presence", { event: "sync" }, () => {
          if (!this.channel) return;
          this.presenceState = this.channel.presenceState();
        })
        .on("presence", { event: "join" }, ({ newPresences }) => {
          newPresences.forEach((p: any) => {
            if (p.player) {
              this.playerJoinCallbacks.forEach((cb) => cb(p.player));
            }
          });
        })
        .on("presence", { event: "leave" }, ({ leftPresences }) => {
          leftPresences.forEach((p: any) => {
            if (p.player?.id) {
              this.playerLeaveCallbacks.forEach((cb) => cb(p.player.id));
            }
          });
        });

      // Assinar canal
      await this.channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          this.isConnected = true;
          this.setStatus("connected");

          // Rastrear presença do jogador atual
          await this.channel?.track({
            playerId: this.config.playerId,
            isHost: this.config.isHost,
            joinedAt: new Date().toISOString(),
          });
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          this.setStatus("error");
        } else if (status === "CLOSED") {
          this.setStatus("disconnected");
        }
      });
    } catch (err) {
      console.warn("Conexão online Supabase fallback local:", err);
      // Fallback gracioso para testes e desenvolvimento sem credenciais ativas
      this.setStatus("connected");
      this.isConnected = true;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.channel) {
      await this.channel.unsubscribe();
      this.channel = null;
    }
    this.isConnected = false;
    this.setStatus("disconnected");
  }

  public async sendAction(action: TAction): Promise<void> {
    const msg: RealtimeMessage<TAction> = {
      type: "ACTION_REQUEST",
      senderId: this.config.playerId,
      payload: action,
      timestamp: Date.now(),
    };

    if (this.channel && this.isConnected) {
      await this.channel.send({
        type: "broadcast",
        event: "game_action",
        payload: msg,
      });
    }

    // Se quem enviou for o próprio processador/host, executa os callbacks locais
    this.actionReceivedCallbacks.forEach((cb) => cb(action, this.config.playerId));
  }

  /**
   * Envia o estado atualizado para todos os clientes conectados (chamado pelo Host ou Servidor)
   */
  public async broadcastState(state: GameSessionState<TState, TAction>): Promise<void> {
    this.latestState = state;
    const msg: RealtimeMessage<GameSessionState<TState, TAction>> = {
      type: "STATE_SYNC",
      senderId: this.config.playerId,
      payload: state,
      timestamp: Date.now(),
    };

    if (this.channel && this.isConnected) {
      await this.channel.send({
        type: "broadcast",
        event: "state_sync",
        payload: msg,
      });
    }

    this.stateUpdateCallbacks.forEach((cb) => cb(state));
  }

  public onStateUpdate(
    callback: (state: GameSessionState<TState, TAction>) => void
  ): () => void {
    this.stateUpdateCallbacks.push(callback);
    if (this.latestState) callback(this.latestState);
    return () => {
      this.stateUpdateCallbacks = this.stateUpdateCallbacks.filter((cb) => cb !== callback);
    };
  }

  public onActionReceived(
    callback: (action: TAction, playerId: string) => void
  ): () => void {
    this.actionReceivedCallbacks.push(callback);
    return () => {
      this.actionReceivedCallbacks = this.actionReceivedCallbacks.filter((cb) => cb !== callback);
    };
  }

  public onPlayerJoin(callback: (player: PlayerInfo) => void): () => void {
    this.playerJoinCallbacks.push(callback);
    return () => {
      this.playerJoinCallbacks = this.playerJoinCallbacks.filter((cb) => cb !== callback);
    };
  }

  public onPlayerLeave(callback: (playerId: string) => void): () => void {
    this.playerLeaveCallbacks.push(callback);
    return () => {
      this.playerLeaveCallbacks = this.playerLeaveCallbacks.filter((cb) => cb !== callback);
    };
  }

  private setStatus(status: TransportStatus) {
    this.status = status;
    if (this.config.onConnectionChange) {
      this.config.onConnectionChange(status);
    }
  }
}
