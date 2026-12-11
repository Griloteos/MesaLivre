"use server";

import { PlayerInfo } from "@/core/engine/types";

export interface OnlineRoomData {
  id: string;
  code: string;
  gameId: string;
  hostPlayerId: string;
  maxPlayers: number;
  players: PlayerInfo[];
  status: "waiting" | "playing" | "completed";
  createdAt: number;
}

// Armazenamento em memória para as salas ativas (sincronizável com banco de dados)
const activeRooms = new Map<string, OnlineRoomData>();

/**
 * Cria uma nova sala online e retorna seus dados
 */
export async function createOnlineRoom(
  gameId: string,
  hostPlayer: PlayerInfo,
  maxPlayers: number = 2
): Promise<{ success: boolean; room?: OnlineRoomData; error?: string }> {
  try {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newRoom: OnlineRoomData = {
      id: roomId,
      code,
      gameId,
      hostPlayerId: hostPlayer.id,
      maxPlayers,
      players: [hostPlayer],
      status: "waiting",
      createdAt: Date.now(),
    };

    activeRooms.set(roomId, newRoom);
    activeRooms.set(code, newRoom); // Permite lookup rápido por código

    return { success: true, room: newRoom };
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao criar sala online" };
  }
}

/**
 * Entra em uma sala online existente pelo código amigável ou ID
 */
export async function joinOnlineRoom(
  codeOrId: string,
  player: PlayerInfo
): Promise<{ success: boolean; room?: OnlineRoomData; error?: string }> {
  try {
    const formatted = codeOrId.trim().toUpperCase();
    const room = activeRooms.get(formatted) || activeRooms.get(codeOrId);

    if (!room) {
      return { success: false, error: "Sala não encontrada ou código expirado." };
    }

    if (room.status === "completed") {
      return { success: false, error: "Esta partida já foi encerrada." };
    }

    // Verificar se o jogador já está na sala (reconexão)
    const existingIndex = room.players.findIndex((p) => p.id === player.id);
    if (existingIndex >= 0) {
      // Atualiza dados e reconecta
      room.players[existingIndex] = {
        ...room.players[existingIndex],
        nickname: player.nickname,
        avatarId: player.avatarId,
      };
      return { success: true, room };
    }

    // Verificar limite de jogadores
    if (room.players.length >= room.maxPlayers) {
      return { success: false, error: "A sala já está cheia." };
    }

    // Adiciona novo participante
    player.seatOrder = room.players.length;
    room.players.push(player);

    return { success: true, room };
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao entrar na sala" };
  }
}

/**
 * Consulta os dados atuais de uma sala pelo ID ou código
 */
export async function getRoomDetails(
  codeOrId: string
): Promise<{ success: boolean; room?: OnlineRoomData; error?: string }> {
  const formatted = codeOrId.trim().toUpperCase();
  const room = activeRooms.get(formatted) || activeRooms.get(codeOrId);
  if (!room) {
    return { success: false, error: "Sala não encontrada" };
  }
  return { success: true, room };
}
