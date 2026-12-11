"use client";

import * as React from "react";
import { PlayerInfo } from "@/core/engine/types";
import { ArrowLeft, RotateCcw, HelpCircle } from "lucide-react";
import Link from "next/link";

interface TurnHeaderProps {
  gameName: string;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  turnNumber: number;
  onRestart: () => void;
  onOpenRules: () => void;
}

export function TurnHeader({
  gameName,
  players,
  currentTurnPlayerId,
  turnNumber,
  onRestart,
  onOpenRules,
}: TurnHeaderProps) {
  const p1 = players[0];
  const p2 = players[1];

  const isP1Turn = currentTurnPlayerId === p1?.id;

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
      {/* Botão Voltar e Título */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
        <Link
          href="/"
          className="btn-tactile p-2.5 rounded-2xl border-2 border-[#E6E1D6] dark:border-[#292E3E] text-neutral-600 dark:text-neutral-300 hover:border-brand-coral"
          title="Voltar à biblioteca"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-black text-lg text-[#1C1917] dark:text-[#F8FAFC]">
            {gameName}
          </h1>
          <span className="text-[11px] font-bold text-neutral-400">
            Turno #{turnNumber} • Mesmo Aparelho
          </span>
        </div>
      </div>

      {/* Participantes & Indicador do Jogador da Vez */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
        {/* Jogador 1 (Azul) */}
        <div
          className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border-2 transition-all ${
            isP1Turn
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 shadow-md scale-105"
              : "border-transparent opacity-60"
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-blue-600 border border-blue-800 shrink-0" />
          <span className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC] truncate max-w-[100px]">
            {p1?.nickname || "Jogador 1"}
          </span>
          {isP1Turn && (
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          )}
        </div>

        <span className="text-xs font-black text-neutral-400">VS</span>

        {/* Jogador 2 (Vermelho) */}
        <div
          className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border-2 transition-all ${
            !isP1Turn
              ? "border-red-500 bg-red-50 dark:bg-red-950/40 shadow-md scale-105"
              : "border-transparent opacity-60"
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-red-600 border border-red-800 shrink-0" />
          <span className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC] truncate max-w-[100px]">
            {p2?.nickname || "Jogador 2"}
          </span>
          {!isP1Turn && (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          )}
        </div>
      </div>

      {/* Ações: Reiniciar e Regras */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <button
          onClick={onOpenRules}
          className="btn-tactile p-2.5 rounded-2xl border-2 border-[#E6E1D6] dark:border-[#292E3E] text-neutral-600 dark:text-neutral-300 hover:border-brand-indigo"
          title="Ver Regras do Jogo"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        <button
          onClick={onRestart}
          className="btn-tactile flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border-2 border-[#E6E1D6] dark:border-[#292E3E] font-bold text-xs text-neutral-600 dark:text-neutral-300 hover:border-brand-coral"
          title="Reiniciar Partida"
        >
          <RotateCcw className="w-4 h-4" />
          Reiniciar
        </button>
      </div>
    </div>
  );
}
