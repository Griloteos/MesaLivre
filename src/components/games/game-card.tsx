"use client";

import * as React from "react";
import Link from "next/link";
import { GameMetadata } from "@/core/games/catalog";
import { Users, Clock, Sparkles, Play, Lock } from "lucide-react";

interface GameCardProps {
  game: GameMetadata;
}

export function GameCard({ game }: GameCardProps) {
  const isAvailable = game.status === "available";
  const isInDev = game.status === "in_development";

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-3xl p-6 bg-white dark:bg-[#1A1D27] border-2 transition-all duration-200 ${
        isAvailable
          ? "border-[#E6E1D6] dark:border-[#292E3E] hover:border-brand-coral hover:shadow-xl hover:-translate-y-1"
          : "border-neutral-200 dark:border-neutral-800 opacity-90"
      }`}
    >
      <div>
        {/* Topo do Card: Ícone com Gradiente e Status Badge */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.accentGradient} flex items-center justify-center text-3xl shadow-md border-2 border-white/20`}
          >
            <span role="img" aria-label={game.name}>
              {game.iconEmoji}
            </span>
          </div>

          <div>
            {isAvailable && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Disponível
              </span>
            )}
            {isInDev && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Em Breve
              </span>
            )}
            {!isAvailable && !isInDev && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-300 dark:border-neutral-700">
                Aguardando Regras
              </span>
            )}
          </div>
        </div>

        {/* Informações Principais */}
        <h3 className="text-xl font-black text-[#1C1917] dark:text-[#F8FAFC] tracking-tight group-hover:text-brand-coral transition-colors mb-1">
          {game.name}
        </h3>
        <p className="text-xs font-semibold text-brand-indigo dark:text-indigo-400 mb-2.5">
          {game.tagline}
        </p>
        <p className="text-sm text-neutral-600 dark:text-neutral-300 line-clamp-2 leading-relaxed mb-5">
          {game.description}
        </p>
      </div>

      <div>
        {/* Pílulas de Metadados: Jogadores, Duração e Idade */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <Users className="w-3.5 h-3.5 text-neutral-500" />
            {game.minPlayers === game.maxPlayers
              ? `${game.minPlayers} pessoas`
              : `${game.minPlayers} a ${game.maxPlayers} pessoas`}
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <Clock className="w-3.5 h-3.5 text-neutral-500" />
            ~{game.durationMin} min
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            <Sparkles className="w-3.5 h-3.5 text-neutral-500" />
            {game.age}
          </span>
        </div>

        {/* Botão de Ação */}
        {isAvailable ? (
          <Link
            href={`/play/${game.id}`}
            className="btn-tactile w-full py-3.5 px-4 rounded-2xl bg-brand-coral text-white font-black text-sm flex items-center justify-center gap-2 border-2 border-orange-700 hover:brightness-105"
          >
            <Play className="w-4 h-4 fill-current" />
            Jogar Agora
          </Link>
        ) : (
          <button
            disabled
            className="w-full py-3.5 px-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 text-neutral-400 dark:text-neutral-500 font-bold text-sm flex items-center justify-center gap-2 cursor-not-allowed border border-neutral-200 dark:border-neutral-800"
          >
            <Lock className="w-4 h-4" />
            {isInDev ? "Em Desenvolvimento" : "Aguardando Regras"}
          </button>
        )}
      </div>
    </div>
  );
}
