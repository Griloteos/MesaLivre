"use client";

import * as React from "react";
import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { PlayerProfileBadge } from "./player-profile-badge";
import { Dices } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 dark:bg-[#0F1117]/80 border-b-2 border-[#E6E1D6] dark:border-[#292E3E] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo da Plataforma */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-coral to-amber-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform border-2 border-orange-600">
            <Dices className="w-7 h-7" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight text-[#1C1917] dark:text-[#F8FAFC]">
              Mesa<span className="text-brand-coral">Livre</span>
            </span>
            <span className="hidden sm:block text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Jogos de Tabuleiro Web
            </span>
          </div>
        </Link>

        {/* Ações da Direita: Perfil do Jogador e Alternador de Tema */}
        <div className="flex items-center gap-3">
          <PlayerProfileBadge />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
