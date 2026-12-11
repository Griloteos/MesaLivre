"use client";

import * as React from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { GAMES_CATALOG } from "@/core/games/catalog";
import { usePlayerStore, AVATARS } from "@/stores/use-player-store";
import { ArrowLeft, Wifi, Globe, Play, ShieldCheck } from "lucide-react";

export default function JoinRoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomCode = (params.roomId as string)?.toUpperCase();
  const gameId = searchParams.get("game") || "connect-4";
  const mode = searchParams.get("mode") || "online";
  const isOnline = mode === "online";

  const game = React.useMemo(
    () => GAMES_CATALOG.find((g) => g.id === gameId) || GAMES_CATALOG[0],
    [gameId]
  );

  const { nickname, avatarId, setNickname, setAvatarId, initialize } =
    usePlayerStore();
  const [localNickname, setLocalNickname] = React.useState("");

  React.useEffect(() => {
    initialize();
  }, [initialize]);

  React.useEffect(() => {
    if (nickname) {
      setLocalNickname(nickname);
    }
  }, [nickname]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (localNickname.trim()) {
      setNickname(localNickname.trim());
    }
    // Redireciona para a partida conectada
    router.push(`/play/${game.id}?room=${roomCode}&mode=${mode}`);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:py-16 space-y-6">
      <Link
        href="/"
        className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:border-brand-coral transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar à Biblioteca
      </Link>

      <div className="p-8 rounded-4xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div
            className={`w-16 h-16 mx-auto rounded-3xl flex items-center justify-center border-2 shadow-md ${
              isOnline
                ? "bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900"
                : "bg-blue-100 dark:bg-blue-950/60 text-brand-indigo border-blue-200 dark:border-blue-900"
            }`}
          >
            {isOnline ? <Globe className="w-8 h-8" /> : <Wifi className="w-8 h-8" />}
          </div>
          <span
            className={`text-xs font-bold uppercase tracking-wider block ${
              isOnline ? "text-purple-600 dark:text-purple-400" : "text-brand-indigo"
            }`}
          >
            {isOnline ? "Entrando na Sala Online" : "Entrando na Sala Wi-Fi"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
            Código: <span className="font-mono text-brand-coral">{roomCode}</span>
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-center gap-1.5">
            {isOnline && <ShieldCheck className="w-4 h-4 text-emerald-500 inline" />}
            Você está se conectando para jogar <strong>{game.name}</strong>
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-5">
          {/* Escolha do Avatar */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300 mb-2">
              Escolha seu Avatar:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {AVATARS.slice(0, 4).map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={`btn-tactile flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all ${
                    avatarId === av.id
                      ? "border-brand-coral bg-orange-50 dark:bg-orange-950/30 scale-105"
                      : "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40"
                  }`}
                >
                  <span className="text-2xl">{av.emoji}</span>
                  <span className="text-[10px] font-semibold text-neutral-500">
                    {av.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Nome / Apelido */}
          <div>
            <label
              htmlFor="join-nickname"
              className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300 mb-2"
            >
              Seu Apelido na Mesa:
            </label>
            <input
              id="join-nickname"
              type="text"
              maxLength={20}
              required
              value={localNickname}
              onChange={(e) => setLocalNickname(e.target.value)}
              placeholder="Ex: Pedro, Maria, Léo..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-sm font-semibold text-[#1C1917] dark:text-[#F8FAFC] focus:outline-none focus:border-brand-coral"
            />
          </div>

          <button
            type="submit"
            className={`btn-tactile w-full py-4 px-6 rounded-2xl text-white font-black text-base flex items-center justify-center gap-2 border-2 hover:brightness-105 shadow-lg ${
              isOnline
                ? "bg-purple-600 border-purple-800"
                : "bg-brand-indigo border-blue-700"
            }`}
          >
            <Play className="w-5 h-5 fill-current" />
            Entrar na Mesa Agora
          </button>
        </form>
      </div>
    </div>
  );
}
