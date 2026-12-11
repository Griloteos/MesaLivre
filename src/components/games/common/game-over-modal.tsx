"use client";

import * as React from "react";
import { PlayerInfo, GameOverResult } from "@/core/engine/types";
import { Trophy, RotateCcw, Home, Sparkles } from "lucide-react";
import Link from "next/link";

interface GameOverModalProps {
  gameOver: GameOverResult;
  players: PlayerInfo[];
  onPlayAgain: () => void;
}

export function GameOverModal({
  gameOver,
  players,
  onPlayAgain,
}: GameOverModalProps) {
  const winner = players.find((p) => p.id === gameOver.winnerId);
  const isTie = !winner;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md p-8 rounded-4xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-center shadow-2xl space-y-6">
        {/* Ícone de Troféu com Brilho */}
        <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping" />
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-500 text-white flex items-center justify-center shadow-lg border-2 border-yellow-600">
            <Trophy className="w-10 h-10" />
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-coral">
            {isTie ? "Fim de Partida" : "Temos um Vencedor!"}
          </span>
          <h2 className="text-3xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
            {isTie ? "Empate!" : `${winner?.nickname} Venceu!`}
          </h2>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {gameOver.reason}
          </p>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-tactile w-full py-4 px-6 rounded-2xl bg-brand-coral text-white font-black text-base flex items-center justify-center gap-2 border-2 border-orange-700 hover:brightness-105 shadow-md"
          >
            <RotateCcw className="w-5 h-5" />
            Jogar Novamente
          </button>

          <Link
            href="/"
            className="btn-tactile w-full py-3.5 px-6 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 font-bold text-sm flex items-center justify-center gap-2 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-400"
          >
            <Home className="w-4 h-4" />
            Voltar à Biblioteca
          </Link>
        </div>
      </div>
    </div>
  );
}
