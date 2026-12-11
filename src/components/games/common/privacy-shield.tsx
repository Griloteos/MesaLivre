"use client";

import * as React from "react";
import { PlayerInfo } from "@/core/engine/types";
import { Eye, Shield, ArrowRight } from "lucide-react";

interface PrivacyShieldProps {
  nextPlayer: PlayerInfo;
  onReveal: () => void;
  isOpen: boolean;
}

export function PrivacyShield({
  nextPlayer,
  onReveal,
  isOpen,
}: PrivacyShieldProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md p-8 rounded-4xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-center shadow-2xl space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center border-2 border-amber-300 dark:border-amber-800 shadow-inner">
          <Shield className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Modo Dispositivo Compartilhado
          </span>
          <h2 className="text-2xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
            Passe o aparelho para:
          </h2>
        </div>

        {/* Card do Jogador Alvo */}
        <div className="flex items-center justify-center gap-4 p-4 rounded-3xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700">
          <span className="text-4xl" role="img" aria-label="Avatar">
            {nextPlayer.avatarId === "panda"
              ? "🐼"
              : nextPlayer.avatarId === "dragon"
              ? "🐲"
              : "🦊"}
          </span>
          <div className="text-left">
            <span className="text-lg font-black block text-[#1C1917] dark:text-[#F8FAFC]">
              {nextPlayer.nickname}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Sua vez de jogar
            </span>
          </div>
        </div>

        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          Suas cartas e recursos secretos serão revelados assim que você clicar
          abaixo. Certifique-se de que ninguém mais está olhando a tela!
        </p>

        <button
          type="button"
          onClick={onReveal}
          className="btn-tactile w-full py-4 px-6 rounded-2xl bg-brand-coral text-white font-black text-base flex items-center justify-center gap-3 border-2 border-orange-700 hover:brightness-105 shadow-lg"
        >
          <Eye className="w-5 h-5" />
          Estou pronto / Ver minhas cartas
        </button>
      </div>
    </div>
  );
}
