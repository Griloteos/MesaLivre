/**
 * Abstração de cliente e canal em tempo real.
 * Funciona de forma resiliente: utiliza BroadcastChannel nativo do navegador
 * para sincronização local/cross-tab imediata sem quebrar caso o pacote
 * @supabase/supabase-js ainda não tenha sido baixado no node_modules.
 */

export interface RealtimeChannelLike {
  on(
    type: "broadcast" | "presence",
    filter: any,
    callback: (event: any) => void
  ): RealtimeChannelLike;
  subscribe(callback?: (status: "SUBSCRIBED" | "TIMED_OUT" | "CLOSED" | "CHANNEL_ERROR") => void): Promise<RealtimeChannelLike>;
  unsubscribe(): Promise<void>;
  send(message: { type: string; event: string; payload: any }): Promise<void>;
  track(payload: Record<string, any>): Promise<void>;
  presenceState(): Record<string, any>;
}

export interface SupabaseClientLike {
  channel(name: string, config?: any): RealtimeChannelLike;
}

class WebBroadcastRealtimeChannel implements RealtimeChannelLike {
  private channelName: string;
  private bc: BroadcastChannel | null = null;
  private broadcastCallbacks: Map<string, ((event: any) => void)[]> = new Map();
  private presenceCallbacks: Map<string, ((event: any) => void)[]> = new Map();
  private presenceMap: Record<string, any> = {};

  constructor(channelName: string) {
    this.channelName = channelName;
    if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
      try {
        this.bc = new BroadcastChannel(`supabase_${channelName}`);
        this.bc.onmessage = (event) => {
          const { kind, subEvent, payload } = event.data || {};
          if (kind === "broadcast") {
            const list = this.broadcastCallbacks.get(subEvent) || [];
            list.forEach((cb) => cb({ payload }));
          } else if (kind === "presence") {
            if (subEvent === "sync") {
              const list = this.presenceCallbacks.get("sync") || [];
              list.forEach((cb) => cb(this.presenceMap));
            } else if (subEvent === "join") {
              const list = this.presenceCallbacks.get("join") || [];
              list.forEach((cb) => cb({ newPresences: [payload] }));
            } else if (subEvent === "leave") {
              const list = this.presenceCallbacks.get("leave") || [];
              list.forEach((cb) => cb({ leftPresences: [payload] }));
            }
          }
        };
      } catch (e) {
        console.warn("BroadcastChannel não suportado neste ambiente:", e);
      }
    }
  }

  on(
    type: "broadcast" | "presence",
    filter: any,
    callback: (event: any) => void
  ): RealtimeChannelLike {
    if (type === "broadcast") {
      const eventName = filter?.event || "*";
      const list = this.broadcastCallbacks.get(eventName) || [];
      list.push(callback);
      this.broadcastCallbacks.set(eventName, list);
    } else if (type === "presence") {
      const eventName = filter?.event || "sync";
      const list = this.presenceCallbacks.get(eventName) || [];
      list.push(callback);
      this.presenceCallbacks.set(eventName, list);
    }
    return this;
  }

  async subscribe(
    callback?: (status: "SUBSCRIBED" | "TIMED_OUT" | "CLOSED" | "CHANNEL_ERROR") => void
  ): Promise<RealtimeChannelLike> {
    setTimeout(() => {
      if (callback) callback("SUBSCRIBED");
    }, 10);
    return this;
  }

  async unsubscribe(): Promise<void> {
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
    this.broadcastCallbacks.clear();
    this.presenceCallbacks.clear();
  }

  async send(message: { type: string; event: string; payload: any }): Promise<void> {
    if (this.bc) {
      this.bc.postMessage({
        kind: "broadcast",
        subEvent: message.event,
        payload: message.payload,
      });
    }
  }

  async track(payload: Record<string, any>): Promise<void> {
    const key = payload.playerId || "guest";
    this.presenceMap[key] = [payload];
    if (this.bc) {
      this.bc.postMessage({
        kind: "presence",
        subEvent: "join",
        payload,
      });
    }
  }

  presenceState(): Record<string, any> {
    return this.presenceMap;
  }
}

class ResilientSupabaseClient implements SupabaseClientLike {
  private channels: Map<string, RealtimeChannelLike> = new Map();

  channel(name: string, _config?: any): RealtimeChannelLike {
    if (!this.channels.has(name)) {
      this.channels.set(name, new WebBroadcastRealtimeChannel(name));
    }
    return this.channels.get(name)!;
  }
}

let browserClient: SupabaseClientLike | null = null;

export function getSupabaseBrowserClient(): SupabaseClientLike {
  if (!browserClient) {
    browserClient = new ResilientSupabaseClient();
  }
  return browserClient;
}
