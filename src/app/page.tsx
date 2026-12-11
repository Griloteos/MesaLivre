"use client";

import * as React from "react";
import { GAMES_CATALOG, GameMetadata } from "@/core/games/catalog";
import { GameCard } from "@/components/games/game-card";
import { usePlayerStore, AVATARS } from "@/stores/use-player-store";
import {
  Users,
  Wifi,
  Globe,
  Sparkles,
  Gamepad2,
  CheckCircle2,
  Dice5,
} from "lucide-react";

type FilterCategory = "all" | "2_players" | "up_to_4" | "5_or_more";

export default function HomePage() {
  const [activeCategory, setActiveCategory] =
    React.useState<FilterCategory>("all");
  const { nickname, avatarId, isLoaded, setNickname, initialize } =
    usePlayerStore();
  const [inputNickname, setInputNickname] = React.useState("");
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  React.useEffect(() => {
    initialize();
  }, [initialize]);

  React.useEffect(() => {
    if (nickname) {
      setInputNickname(nickname);
    }
  }, [nickname]);

  const handleNicknameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputNickname.trim()) {
      setNickname(inputNickname.trim());
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  const filteredGames = React.useMemo(() => {
    return GAMES_CATALOG.filter((game) => {
      if (activeCategory === "2_players") {
        return game.minPlayers <= 2 && game.maxPlayers >= 2;
      }
      if (activeCategory === "up_to_4") {
        return game.minPlayers <= 4 && game.maxPlayers <= 4;
      }
      if (activeCategory === "5_or_more") {
        return game.maxPlayers >= 5;
      }
      return true;
    });
  }, [activeCategory]);

  const currentAvatar =
    AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* 1. HERO & CAMPO RÁPIDO DE APELIDO */}
      <section className="relative overflow-hidden rounded-4xl p-6 sm:p-10 lg:p-12 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-indigo-500/10 border-2 border-[#E6E1D6] dark:border-[#292E3E]">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-brand-coral border border-orange-300 dark:border-orange-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            100% no Navegador • Sem Cadastro
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#1C1917] dark:text-[#F8FAFC] tracking-tight leading-tight">
            Jogos de tabuleiro para jogar junto,{" "}
            <span className="text-brand-coral underline decoration-wavy decoration-orange-400">
              onde você estiver.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Escolha um jogo, convide amigos ou família e comece em segundos. No
            mesmo celular, na mesma rede Wi-Fi ou pela internet.
          </p>

          {/* Card Rápido de Identificação */}
          <div className="pt-4">
            <form
              onSubmit={handleNicknameSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-2xl sm:rounded-full bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] max-w-xl shadow-md"
            >
              <div className="flex items-center gap-2 px-2">
                <span className="text-2xl" role="img" aria-label="Avatar">
                  {currentAvatar.emoji}
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={inputNickname}
                  onChange={(e) => setInputNickname(e.target.value)}
                  placeholder="Digite seu nome ou apelido..."
                  className="w-full bg-transparent text-sm sm:text-base font-semibold text-[#1C1917] dark:text-[#F8FAFC] placeholder:text-neutral-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="btn-tactile px-6 py-3 rounded-xl sm:rounded-full bg-brand-coral text-white font-bold text-sm border-2 border-orange-700 hover:brightness-105 flex items-center justify-center gap-2 shrink-0"
              >
                {savedSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    Salvo!
                  </>
                ) : (
                  <>
                    <Dice5 className="w-4 h-4" />
                    Confirmar Nome
                  </>
                )}
              </button>
            </form>
            <p className="text-[12px] text-neutral-500 dark:text-neutral-400 mt-2 px-2">
              Seu nome fica salvo no seu próprio navegador para as próximas
              partidas.
            </p>
          </div>
        </div>
      </section>

      {/* 2. EXPLICAÇÃO DAS TRÊS MODALIDADES */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/60 text-brand-coral flex items-center justify-center mb-4">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#1C1917] dark:text-[#F8FAFC] mb-1">
            Mesmo Aparelho
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Passe o celular ou tablet na roda. Funciona offline com cortina de
            privacidade para jogos com cartas secretas.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-brand-indigo flex items-center justify-center mb-4">
            <Wifi className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#1C1917] dark:text-[#F8FAFC] mb-1">
            Rede Wi-Fi Local
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Cada um joga do seu próprio celular conectado ao mesmo Wi-Fi, sem
            gastar plano de dados ou depender da internet.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-4">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[#1C1917] dark:text-[#F8FAFC] mb-1">
            Online pela Internet
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Crie uma sala privada, envie o código aos amigos e jogue em tempo
            real de qualquer lugar do mundo.
          </p>
        </div>
      </section>

      {/* 3. BIBLIOTECA DE JOGOS & FILTROS POR JOGADORES */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1C1917] dark:text-[#F8FAFC] tracking-tight">
              Biblioteca de Jogos
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Explore o catálogo organizado pela quantidade de participantes
            </p>
          </div>

          {/* Abas de Filtro por Quantidade de Pessoas */}
          <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
            <button
              onClick={() => setActiveCategory("all")}
              className={`btn-tactile px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === "all"
                  ? "bg-brand-coral text-white border-2 border-orange-700"
                  : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              Todos ({GAMES_CATALOG.length})
            </button>

            <button
              onClick={() => setActiveCategory("2_players")}
              className={`btn-tactile px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === "2_players"
                  ? "bg-brand-coral text-white border-2 border-orange-700"
                  : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              2 Pessoas
            </button>

            <button
              onClick={() => setActiveCategory("up_to_4")}
              className={`btn-tactile px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === "up_to_4"
                  ? "bg-brand-coral text-white border-2 border-orange-700"
                  : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              Até 4 Pessoas
            </button>

            <button
              onClick={() => setActiveCategory("5_or_more")}
              className={`btn-tactile px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === "5_or_more"
                  ? "bg-brand-coral text-white border-2 border-orange-700"
                  : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              5+ Pessoas
            </button>
          </div>
        </div>

        {/* Grade de Jogos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>
    </div>
  );
}
