"use client";

import * as React from "react";
import { PlayerInfo } from "@/core/engine/types";
import { GameMetadata } from "@/core/games/catalog";
import { QrCard } from "./qr-card";
import { Users, Wifi, Globe, Play, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";

interface RoomLobbyProps {
  game: GameMetadata;
  roomCode: string;
  players: PlayerInfo[];
  isHost: boolean;
  mode: "local_wifi" | "online";
  onStartGame: () => void;
}

export function RoomLobby({
  game,
  roomCode,
  players,
  isHost,
  mode,
  onStartGame,
}: RoomLobbyProps) {
  const canStart = players.length >= game.minPlayers;
  const isOnline = mode === "online";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Botão Voltar */}
      <Link
        href="/"
        className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:border-brand-coral transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Sair da Sala
      </Link>

      {/* Cabeçalho da Sala */}
      <div className="flex items-center justify-between p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 ${
              isOnline
                ? "bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900"
                : "bg-blue-100 dark:bg-blue-950/60 text-brand-indigo border-blue-200 dark:border-blue-900"
            }`}
          >
            {isOnline ? <Globe className="w-7 h-7" /> : <Wifi className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
                {isOnline ? "Sala Online" : "Sala Wi-Fi"}: {game.name}
              </h2>
            </div>
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              {isOnline ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Supabase Realtime • Validação no servidor
                </>
              ) : (
                "Conexão local ponto a ponto (P2P WebRTC)"
              )}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block">
            Participantes
          </span>
          <span
            className={`text-lg font-black ${
              isOnline ? "text-purple-600 dark:text-purple-400" : "text-brand-indigo"
            }`}
          >
            {players.length} / {game.maxPlayers}
          </span>
        </div>
      </div>

      {/* QR Code e Código de Entrada */}
      <QrCard roomCode={roomCode} gameId={game.id} />

      {/* Lista de Jogadores na Mesa */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#1C1917] dark:text-[#F8FAFC] flex items-center gap-2">
            <Users className="w-5 h-5 text-neutral-400" />
            Jogadores na Mesa
          </h3>
          {!canStart && (
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Aguardando mais participantes...
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {players.map((player) => (
            <div
              key={player.id}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl" role="img" aria-label="Avatar">
                  {player.avatarId === "panda"
                    ? "🐼"
                    : player.avatarId === "dragon"
                    ? "🐲"
                    : player.avatarId === "lion"
                    ? "🦁"
                    : player.avatarId === "cat"
                    ? "🐱"
                    : player.avatarId === "koala"
                    ? "🐨"
                    : player.avatarId === "owl"
                    ? "🦉"
                    : player.avatarId === "tiger"
                    ? "🐯"
                    : "🦊"}
                </span>
                <div>
                  <span className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC] block">
                    {player.nickname}
                  </span>
                  <span className="text-xs text-neutral-400">
                    Posição #{player.seatOrder + 1}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {player.isHost && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold">
                    👑 Host
                  </span>
                )}
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>
          ))}

          {/* Vagas restantes */}
          {Array.from({ length: Math.max(0, game.maxPlayers - players.length) }).map(
            (_, idx) => (
              <div
                key={`empty-${idx}`}
                className="flex items-center gap-3 p-3.5 rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-600"
              >
                <div className="w-8 h-8 rounded-full border-2 border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-xs font-bold">
                  {players.length + idx + 1}
                </div>
                <span className="text-sm font-semibold">Vaga aberta</span>
              </div>
            )
          )}
        </div>
      </div>

      {/* Ação de Início para o Anfitrião */}
      {isHost ? (
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-center space-y-3">
          <button
            onClick={onStartGame}
            disabled={!canStart}
            className={`btn-tactile w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all ${
              canStart
                ? isOnline
                  ? "bg-purple-600 hover:bg-purple-700 text-white shadow-lg border-2 border-purple-800 animate-bounce"
                  : "bg-brand-coral hover:bg-orange-600 text-white shadow-lg border-2 border-orange-700 animate-bounce"
                : "bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 cursor-not-allowed border-2 border-neutral-300 dark:border-neutral-700"
            }`}
          >
            <Play className="w-5 h-5 fill-current" />
            {canStart
              ? "Começar Partida Agora!"
              : `Aguardando no mínimo ${game.minPlayers} jogadores`}
          </button>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Você é o anfitrião. A partida começará para todos os participantes
            assim que você clicar no botão.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
          <p className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-brand-coral" />
            Aguardando o anfitrião iniciar a partida...
          </p>
        </div>
      )}
    </div>
  );
}
