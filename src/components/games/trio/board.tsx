"use client";

import * as React from "react";
import { TrioState, TrioCard, SPICY_CONNECTED_PAIRS } from "@/core/games/trio/types";
import { PlayerInfo } from "@/core/engine/types";
import { PrivacyShield } from "@/components/games/common/privacy-shield";
import { AVATARS } from "@/stores/use-player-store";
import {
  Sparkles,
  AlertTriangle,
  Award,
  EyeOff,
  Flame,
  ArrowRight,
} from "lucide-react";

interface TrioBoardProps {
  gameState: TrioState;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onRevealCenter: (cardId: string) => void;
  onRevealHandExtreme: (targetPlayerId: string, extreme: "min" | "max") => void;
  onDismissMismatch: () => void;
}

const CARD_INK: Record<
  number,
  { ink: string; soft: string; ring: string }
> = {
  1: { ink: "text-sky-700", soft: "from-sky-50 to-sky-100", ring: "ring-sky-300" },
  2: { ink: "text-emerald-700", soft: "from-emerald-50 to-emerald-100", ring: "ring-emerald-300" },
  3: { ink: "text-amber-700", soft: "from-amber-50 to-amber-100", ring: "ring-amber-300" },
  4: { ink: "text-orange-700", soft: "from-orange-50 to-orange-100", ring: "ring-orange-300" },
  5: { ink: "text-violet-700", soft: "from-violet-50 to-violet-100", ring: "ring-violet-300" },
  6: { ink: "text-rose-700", soft: "from-rose-50 to-rose-100", ring: "ring-rose-300" },
  7: { ink: "text-amber-800", soft: "from-yellow-100 to-amber-200", ring: "ring-amber-400" },
  8: { ink: "text-cyan-700", soft: "from-cyan-50 to-cyan-100", ring: "ring-cyan-300" },
  9: { ink: "text-teal-700", soft: "from-teal-50 to-teal-100", ring: "ring-teal-300" },
  10: { ink: "text-indigo-700", soft: "from-indigo-50 to-indigo-100", ring: "ring-indigo-300" },
  11: { ink: "text-fuchsia-700", soft: "from-fuchsia-50 to-fuchsia-100", ring: "ring-fuchsia-300" },
  12: { ink: "text-red-700", soft: "from-red-50 to-red-100", ring: "ring-red-300" },
};

function spicyPartner(num: number): number | null {
  for (const [a, b] of SPICY_CONNECTED_PAIRS) {
    if (a === num) return b;
    if (b === num) return a;
  }
  return null;
}

function PlayingCardFace({
  number,
  size = "md",
  label,
  spicy,
}: {
  number: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  spicy?: boolean;
}) {
  const theme = CARD_INK[number] || CARD_INK[1];
  const dims =
    size === "lg"
      ? "w-20 h-32 sm:w-24 sm:h-40"
      : size === "sm"
      ? "w-12 h-18 sm:w-14 sm:h-22"
      : "w-16 h-24 sm:w-20 sm:h-32";
  const numSize =
    size === "lg" ? "text-5xl" : size === "sm" ? "text-base" : "text-4xl sm:text-5xl";
  const partner = spicy ? spicyPartner(number) : null;

  return (
    <div
      className={`${dims} relative rounded-2xl bg-gradient-to-br ${theme.soft} border border-white shadow-[0_8px_20px_rgba(28,25,23,0.18)] overflow-hidden flex flex-col justify-between p-2 ${
        number === 7 ? `ring-2 ${theme.ring}` : ""
      }`}
    >
      <div className="absolute inset-[5px] rounded-xl border border-black/5 pointer-events-none" />
      <div className={`relative z-10 flex items-start justify-between ${theme.ink}`}>
        <div className="leading-none">
          <div className="font-black font-mono text-[11px] sm:text-xs">{number}</div>
          {label && (
            <div className="text-[8px] font-bold uppercase tracking-wider opacity-60 mt-0.5">
              {label}
            </div>
          )}
        </div>
        {partner !== null && (
          <div className="px-1.5 py-0.5 rounded-md bg-orange-500/15 text-orange-700 text-[8px] font-black">
            ↔{partner}
          </div>
        )}
      </div>

      <div className={`relative z-10 text-center font-black font-mono ${numSize} ${theme.ink}`}>
        {number}
      </div>

      <div className={`relative z-10 flex items-end justify-between ${theme.ink}`}>
        <span className="text-[8px] font-bold uppercase tracking-widest opacity-50">TRIO</span>
        <span className="font-black font-mono text-[11px] sm:text-xs rotate-180">{number}</span>
      </div>
    </div>
  );
}

function PlayingCardBack({
  size = "md",
  interactive = false,
  disabled = false,
  onClick,
  caption,
}: {
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  caption?: string;
}) {
  const dims =
    size === "lg"
      ? "w-24 h-36 sm:w-28 sm:h-40"
      : size === "sm"
      ? "w-10 h-14"
      : "w-16 h-24 sm:w-20 sm:h-28";

  const body = (
    <div
      className={`${dims} relative rounded-2xl overflow-hidden border-2 border-[#2a1f55] shadow-[0_8px_18px_rgba(49,30,99,0.35)] ${
        interactive && !disabled ? "hover:scale-105 hover:-translate-y-0.5" : ""
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      style={{
        background:
          "radial-gradient(circle at 30% 20%, #7c5cff 0%, #4c1d95 45%, #1e1b4b 100%)",
      }}
    >
      <div
        className="absolute inset-[6px] rounded-xl border border-white/25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 8px)",
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white/90">
        <div className="w-8 h-8 rounded-full border border-white/40 flex items-center justify-center bg-white/10 backdrop-blur-sm">
          <span className="text-sm font-black">T</span>
        </div>
        {caption && (
          <span className="mt-1.5 text-[9px] font-black uppercase tracking-wider text-white/80">
            {caption}
          </span>
        )}
      </div>
    </div>
  );

  if (!interactive) return body;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="btn-tactile transition-transform"
      title={caption || "Virar carta"}
    >
      {body}
    </button>
  );
}

export function TrioBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onRevealCenter,
  onRevealHandExtreme,
  onDismissMismatch,
}: TrioBoardProps) {
  const [showPrivacyShield, setShowPrivacyShield] = React.useState(true);
  const [previousTurnPlayerId, setPreviousTurnPlayerId] =
    React.useState(currentTurnPlayerId);
  const [countdown, setCountdown] = React.useState<number | null>(null);

  const isBusted = gameState.turnStatus === "busted";
  const isSuccess = gameState.turnStatus === "trio_success";
  const isSpicy = gameState.mode === "spicy";
  const currentPlayer =
    players.find((p) => p.id === currentTurnPlayerId) || players[0];

  React.useEffect(() => {
    if (currentTurnPlayerId !== previousTurnPlayerId && !isGameOver) {
      setShowPrivacyShield(true);
      setPreviousTurnPlayerId(currentTurnPlayerId);
    }
  }, [currentTurnPlayerId, previousTurnPlayerId, isGameOver]);

  React.useEffect(() => {
    if (!isBusted) {
      setCountdown(null);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      const remaining = Math.max(0, 2.5 - (Date.now() - start) / 1000);
      setCountdown(Number(remaining.toFixed(1)));
      if (remaining <= 0) {
        clearInterval(interval);
        setCountdown(null);
        onDismissMismatch();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isBusted, onDismissMismatch]);

  const getAvatarEmoji = (avatarId: string) =>
    AVATARS.find((a) => a.id === avatarId)?.emoji || "🦊";

  const getHandCards = (playerId: string): TrioCard[] => {
    const hand = gameState.hands[playerId] as any;
    if (Array.isArray(hand)) return hand;
    return hand?.cards || [];
  };

  const getHandCount = (playerId: string): number => {
    const hand = gameState.hands[playerId] as any;
    if (Array.isArray(hand)) return hand.length;
    return hand?.count ?? 0;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto select-none space-y-6">
      <PrivacyShield
        isOpen={showPrivacyShield && !isGameOver}
        nextPlayer={currentPlayer}
        onReveal={() => setShowPrivacyShield(false)}
      />

      {/* Placar de Trios */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {players.map((p) => {
          const trios = gameState.collectedTrios[p.id] || [];
          const isTurn = p.id === currentTurnPlayerId;

          return (
            <div
              key={p.id}
              className={`p-4 rounded-3xl border-2 transition-all ${
                isTurn
                  ? "bg-violet-50 dark:bg-violet-950/30 border-violet-500 ring-4 ring-violet-500/15 shadow-lg"
                  : "bg-white dark:bg-[#1A1D27] border-[#E6E1D6] dark:border-[#292E3E]"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-2xl border border-neutral-200 dark:border-neutral-700">
                    {getAvatarEmoji(p.avatarId)}
                  </div>
                  <div>
                    <div className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
                      {p.nickname}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                      {isTurn ? "Jogando agora" : "Aguardando"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-neutral-400 uppercase">Trios</div>
                  <div className="text-xl font-black font-mono text-violet-600">{trios.length}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800 min-h-[28px]">
                {trios.length === 0 ? (
                  <span className="text-[11px] text-neutral-400 italic">Nenhum trio ainda</span>
                ) : (
                  trios.map((num, i) => (
                    <span
                      key={`${p.id}-trio-${num}-${i}`}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-black border ${
                        num === 7
                          ? "bg-amber-200 text-amber-900 border-amber-400"
                          : "bg-violet-600 text-white border-violet-800"
                      }`}
                    >
                      Trio {num}
                      {isSpicy && spicyPartner(num) ? ` ↔${spicyPartner(num)}` : ""}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mesa central */}
      <div className="w-full p-5 sm:p-6 rounded-[2rem] bg-[radial-gradient(circle_at_top,#2f1b58,#17122b_55%,#0f0c1a)] border-4 border-[#3b276d] shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-violet-200">
              <Award className="w-4 h-4" />
              <h3 className="font-black text-base">
                Centro da Mesa
              </h3>
              {isSpicy && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-black uppercase">
                  <Flame className="w-3 h-3" /> Picante
                </span>
              )}
            </div>
            <p className="text-xs text-violet-200/70 mt-1">
              Vire cartas do centro ou peça a menor/maior carta de uma mão. Todas precisam ter o mesmo número.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacyShield(true)}
            className="btn-tactile inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/10 text-violet-100 border border-white/15 text-xs font-bold hover:bg-white/15"
          >
            <EyeOff className="w-4 h-4" />
            Ocultar tela
          </button>
        </div>

        {isBusted && (
          <div className="p-4 rounded-3xl bg-red-500/15 border-2 border-red-400 text-red-100 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-300 shrink-0 mt-0.5" />
              <div>
                <div className="font-black text-sm">Números diferentes!</div>
                <div className="text-xs font-semibold opacity-90">
                  {gameState.bustedReason ||
                    "A jogada encerra imediatamente. As cartas voltam para suas origens."}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissMismatch}
              className="btn-tactile px-5 py-2.5 rounded-2xl bg-red-600 text-white text-xs font-black border-2 border-red-800 flex items-center gap-2"
            >
              Passar a vez
              {countdown !== null && (
                <span className="font-mono bg-red-800/60 px-1.5 py-0.5 rounded-md">
                  {countdown}s
                </span>
              )}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isSuccess && (
          <div className="p-3 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-100 text-xs font-black flex items-center justify-center gap-2 animate-pulse">
            <Sparkles className="w-4 h-4" />
            Trio conquistado! As três cartas saíram da mesa.
          </div>
        )}

        {/* Cartas reveladas no turno */}
        <div className="rounded-3xl bg-black/25 border border-white/10 p-4">
          <div className="text-[11px] font-black uppercase tracking-wider text-violet-200/80 mb-3">
            Reveladas neste turno ({gameState.revealedInTurn.length}/3)
          </div>
          <div className="flex items-center gap-3 min-h-[112px] overflow-x-auto">
            {gameState.revealedInTurn.length === 0 ? (
              <span className="text-xs text-violet-200/50 italic">
                Nenhuma carta revelada ainda.
              </span>
            ) : (
              gameState.revealedInTurn.map((card, idx) => (
                <div key={`${card.id}-${idx}`} className="animate-fade-in shrink-0">
                  <PlayingCardFace
                    number={card.number}
                    size="lg"
                    spicy={isSpicy}
                    label={card.from === "center" ? "Centro" : card.handPosition === "min" ? "Menor" : "Maior"}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Grade do centro */}
        {gameState.centerCards.length > 0 && (
          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-12 gap-2 sm:gap-3 justify-items-center">
            {gameState.centerCards.map((card) => {
              if (card.isCollected) {
                return (
                  <div
                    key={card.id}
                    className="w-20 h-28 sm:w-24 sm:h-36 rounded-2xl border-2 border-dashed border-white/15 opacity-30"
                  />
                );
              }

              if (card.faceUp) {
                return (
                  <PlayingCardFace
                    key={card.id}
                    number={card.number}
                    size="md"
                    spicy={isSpicy}
                    label="Centro"
                  />
                );
              }

              return (
                <PlayingCardBack
                  key={card.id}
                  size="md"
                  interactive
                  disabled={isGameOver || isBusted}
                  onClick={() => onRevealCenter(card.id)}
                  caption="Virar"
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Mãos */}
      <div className="w-full space-y-3">
        <div className="px-1">
          <h3 className="font-black text-base text-[#1C1917] dark:text-[#F8FAFC]">
            Mãos dos participantes
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Só é permitido pedir a carta <strong>menor</strong> ou <strong>maior</strong> de cada mão.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {players.map((p) => {
            const isMe = p.id === currentTurnPlayerId;
            const myCards = getHandCards(p.id);
            const count = getHandCount(p.id);

            return (
              <div
                key={p.id}
                className={`p-4 rounded-3xl border-2 space-y-3 ${
                  isMe
                    ? "bg-violet-50/80 dark:bg-violet-950/20 border-violet-400"
                    : "bg-white dark:bg-[#1A1D27] border-[#E6E1D6] dark:border-[#292E3E]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getAvatarEmoji(p.avatarId)}</span>
                    <div>
                      <div className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
                        {p.nickname} {isMe ? "(sua mão)" : ""}
                      </div>
                      <div className="text-[11px] text-neutral-500 font-semibold">
                        {count} {count === 1 ? "carta" : "cartas"}
                      </div>
                    </div>
                  </div>

                  {!isGameOver && !isBusted && count > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRevealHandExtreme(p.id, "min")}
                        className="btn-tactile px-3 py-1.5 rounded-xl bg-sky-600 text-white text-[11px] font-black border border-sky-800"
                      >
                        Menor
                      </button>
                      <button
                        type="button"
                        onClick={() => onRevealHandExtreme(p.id, "max")}
                        className="btn-tactile px-3 py-1.5 rounded-xl bg-orange-600 text-white text-[11px] font-black border border-orange-800"
                      >
                        Maior
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-end gap-2 py-1 min-h-[96px]">
                  {isMe && myCards.length > 0
                    ? myCards.map((card, idx) => {
                        const isExtreme = idx === 0 || idx === myCards.length - 1;
                        return (
                          <div
                            key={card.id}
                            className={isExtreme ? "scale-110" : "scale-100"}
                          >
                            <PlayingCardFace
                              number={card.number}
                              size="md"
                              spicy={isSpicy}
                              label={idx === 0 ? "Mín" : idx === myCards.length - 1 ? "Máx" : undefined}
                            />
                          </div>
                        );
                      })
                    : Array.from({ length: count }).map((_, idx) => {
                        const isMin = idx === 0;
                        const isMax = idx === count - 1;
                        if (isMin || isMax) {
                          return (
                            <PlayingCardBack
                              key={`${p.id}-edge-${idx}`}
                              size="md"
                              interactive
                              disabled={isGameOver || isBusted}
                              onClick={() =>
                                onRevealHandExtreme(p.id, isMin ? "min" : "max")
                              }
                              caption={isMin ? "Menor" : "Maior"}
                            />
                          );
                        }
                        return (
                          <PlayingCardBack
                            key={`${p.id}-mid-${idx}`}
                            size="md"
                            disabled
                          />
                        );
                      })}

                  {count === 0 && (
                    <span className="text-xs text-neutral-400 italic">Mão vazia</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
