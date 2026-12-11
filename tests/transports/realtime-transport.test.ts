import { describe, it, expect, vi } from "vitest";
import { RealtimeTransport } from "../../src/core/transports/realtime-transport";
import { GameSessionState } from "../../src/core/engine/types";

describe("RealtimeTransport Protocol and Behavior", () => {
  it("deve inicializar com status disconnected e conectar com sucesso", async () => {
    const transport = new RealtimeTransport({
      roomId: "ROOM123",
      playerId: "p1-test",
      isHost: true,
    });

    expect(transport.status).toBe("disconnected");

    await transport.connect();
    expect(transport.status).toBe("connected");
  });

  it("deve disparar callbacks de stateUpdate quando o estado é transmitido", async () => {
    const transport = new RealtimeTransport({
      roomId: "ROOM123",
      playerId: "p1-test",
      isHost: true,
    });

    await transport.connect();

    const mockState: GameSessionState = {
      sessionId: "sess_1",
      gameId: "connect-4",
      status: "active",
      players: [
        { id: "p1", nickname: "Jogador 1", avatarId: "fox", seatOrder: 0 },
        { id: "p2", nickname: "Jogador 2", avatarId: "panda", seatOrder: 1 },
      ],
      currentTurnPlayerId: "p1",
      turnNumber: 1,
      direction: 1,
      gameState: {},
      history: [],
      winnerId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    let receivedState: any = null;
    transport.onStateUpdate((state) => {
      receivedState = state;
    });

    await transport.broadcastState(mockState);
    expect(receivedState).toEqual(mockState);
  });

  it("deve permitir envio de ações e notificar listeners locais do host", async () => {
    const transport = new RealtimeTransport({
      roomId: "ROOM_ACTIONS",
      playerId: "host_player",
      isHost: true,
    });

    await transport.connect();

    let capturedAction: any = null;
    let sender: string | null = null;

    transport.onActionReceived((action, senderId) => {
      capturedAction = action;
      sender = senderId;
    });

    await transport.sendAction({ type: "DROP_TOKEN", column: 3 });

    expect(capturedAction).toEqual({ type: "DROP_TOKEN", column: 3 });
    expect(sender).toBe("host_player");
  });

  it("deve gerenciar desconexão e limpeza de canais", async () => {
    const transport = new RealtimeTransport({
      roomId: "ROOM_DISCONNECT",
      playerId: "p1",
      isHost: false,
    });

    await transport.connect();
    expect(transport.status).toBe("connected");

    await transport.disconnect();
    expect(transport.status).toBe("disconnected");
  });
});
