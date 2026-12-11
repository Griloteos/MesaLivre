"use client";

import * as React from "react";
import { TrioState, TrioCard } from "@/core/games/trio/types";
import { PlayerInfo } from "@/core/engine/types";
import { PrivacyShield } from "@/components/games/common/privacy-shield";
import {
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Award,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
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

const NUMBER_COLORS: Record<number, string> = {
  1: "from-sky-400 to-blue-600 text-white",
  2: "from-emerald-400 to-teal-600 text-white",
  3: "from-amber-400 to-yellow-600 text-neutral-900",
  4: "from-orange-400 to-red-600 text-white",
  5: "from-purple-400 to-indigo-600 text-white",
  6: "from-pink-400 to-rose-600 text-white",
  7: "from-amber-300 via-yellow-400 to-amber-600 text-neutral-950 ring-4 ring-yellow-400/80 animate-pulse font-black",
  8: "from-cyan-400 to-blue-600 text-white",
  9: "from-teal-400 to-emerald-600 text-white",
  10: "from-violet-400 to-purple-700 text-white",
  11: "from-fuchsia-400 to-pink-700 text-white",
  12: "from-rose-500 to-red-800 text-white",
};

export function TrioBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onRevealCenter,
  onRevealHandExtreme,
  onDismissMismatch,
}: TrioBoardProps) {
  const [countdown, setCountdown] = React.useState<number | null>(null);
  const [showPrivacyShield, setShowPrivacyShield] = React.useState(false);
  const [previousTurnPlayerId, setPreviousTurnPlayerId] = React.useState(currentTurnPlayerId);

  const isBusted = gameState.turnStatus === "busted";
  const isSuccess = gameState.turnStatus === "trio_success";

  // Cortina de privacidade ao passar o turno no modo local
  React.useEffect(() => {
    if (currentTurnPlayerId !== previousTurnPlayerId && !isGameOver) {
      setShowPrivacyShield(true);
      setPreviousTurnPlayerId(currentTurnPlayerId);
    }
  }, [currentTurnPlayerId, previousTurnPlayerId, isGameOver]);

  // Cronômetro de 2,5s para mismatch (falha de número)
  React.useEffect(() => {
    if (isBusted) {
      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const remaining = Math.max(0, 2.5 - elapsed);
        setCountdown(Number(remaining.toFixed(1)));

        if (remaining <= 0) {
          clearInterval(interval);
          setCountdown(null);
          onDismissMismatch();
        }
      }, 100);

      return () => clearInterval(interval);
    } else {
      setCountdown(null);
    }
  }, [isBusted, onDismissMismatch]);

  const activePlayer = players.find((p) => p.id === currentTurnPlayerId) || players[0];
  const activeHand = gameState.hands[currentTurnPlayerId] || [];

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto select-none space-y-6">
      {/* Cortina de Privacidade (Pass & Play no mesmo aparelho) */}
      <PrivacyShield
        isOpen={showPrivacyShield}
        nextPlayer={activePlayer}
        onReveal={() => setShowPrivacyShield(false)}
      />

      {/* 1. VITRINE DE TRIOS CONQUISTADOS */}
      <div className="w-full flex items-center justify-between p-4 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] shadow-sm overflow-x-auto gap-4">
        <div className="flex items-center gap-2 text-xs font-black text-neutral-500 uppercase tracking-wider shrink-0">
          <Award className="w-4 h-4 text-brand-coral" />
          <span>Trios Conquistados:</span>
        </div>

        <div className="flex items-center gap-3">
          {players.map((p) => {
            const trios = gameState.collectedTrios[p.id] || [];
            const isTurn = p.id === currentTurnPlayerId;

            return (
              <div
                key={p.id}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                  isTurn
                    ? "bg-brand-coral/15 text-brand-coral border-2 border-brand-coral/40 scale-105 shadow-sm"
                    : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700"
                }`}
              >
                <span>{p.nickname}:</span>
                <div className="flex items-center gap-1">
                  {trios.length === 0 && (
                    <span className="text-[11px] text-neutral-400 font-normal">Nenhum</span>
                  )}
                  {trios.map((num, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs shadow-sm bg-gradient-to-br ${NUMBER_COLORS[num]}`}
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. ÁREA DE REVELAÇÃO DO TURNO (CARTAS NA MESA) */}
      <div className="w-full p-6 rounded-4xl bg-[#F0EBE1] dark:bg-[#1C202C] border-2 border-[#D5CEC0] dark:border-[#2D3346] shadow-md flex flex-col items-center space-y-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-xs font-bold text-neutral-600 dark:text-neutral-400">
            <Sparkles className="w-4 h-4 text-brand-coral" />
            <span>Cartas Reveladas neste Turno (Meta: 3 com o mesmo número):</span>
          </div>

          {isBusted && (
            <button
              type="button"
              onClick={onDismissMismatch}
              className="btn-tactile px-4 py-2 rounded-2xl bg-red-600 text-white text-xs font-black border-2 border-red-800 flex items-center gap-2 hover:brightness-110 shadow"
            >
              <span>Passar a Vez</span>
              {countdown !== null && (
                <span className="font-mono bg-red-700/60 px-1.5 py-0.5 rounded-md">
                  {countdown}s
                </span>
              )}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Banner de Aviso de Falha ou Sucesso */}
        {isBusted && (
          <div className="w-full p-3 rounded-2xl bg-red-500/20 border-2 border-red-500 text-red-800 dark:text-red-200 text-xs font-black flex items-center justify-center gap-2 animate-bounce">
            <AlertTriangle className="w-4 h-4" />
            {gameState.bustedReason}
          </div>
        )}

        {isSuccess && (
          <div className="w-full p-3 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500 text-emerald-800 dark:text-emerald-200 text-xs font-black flex items-center justify-center gap-2 animate-pulse">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            PARABÉNS! TRIO CONQUISTADO COM SUCESSO!
          </div>
        )}

        {/* Cartas Viradas no Turno */}
        <div className="flex items-center justify-center gap-4 min-h-[140px] py-2">
          {gameState.revealedInTurn.map((card, idx) => (
            <div
              key={card.id}
              className={`w-20 h-28 sm:w-24 sm:h-32 rounded-3xl p-2.5 flex flex-col items-center justify-between shadow-2xl border-2 transition-all transform scale-105 animate-fade-in bg-gradient-to-br ${
                NUMBER_COLORS[card.number]
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-90">
                {card.from === "center" ? "Centro" : `${card.handPosition?.toUpperCase()}`}
              </span>
              <span className="text-4xl sm:text-5xl font-black filter drop-shadow-md">
                {card.number}
              </span>
              <span className="text-[10px] font-bold opacity-80">TRIO</span>
            </div>
          ))}

          {gameState.revealedInTurn.length === 0 && (
            <span className="text-xs text-neutral-400 italic">
              Nenhuma carta revelada ainda. Clique em uma carta do centro ou peça a Menor/Maior de um jogador!
            </span>
          )}
        </div>
      </div>

      {/* 3. CENTRO DA MESA (CARTAS FECHADAS) */}
      {gameState.centerCards.length > 0 && (
        <div className="w-full p-5 rounded-4xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-neutral-500">
              Cartas no Centro da Mesa ({gameState.centerCards.filter((c) => !c.isCollected && !c.faceUp).length} restantes):
            </span>
            <span className="text-[11px] text-neutral-400">Clique para virar uma carta</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
            {gameState.centerCards.map((card) => {
              if (card.isCollected) {
                return (
                  <div
                    key={card.id}
                    className="aspect-[3/4] rounded-2xl border-2 border-dashed border-neutral-300 dark:border-neutral-800 opacity-20 pointer-events-none"
                  />
                );
              }

              if (card.faceUp) {
                return (
                  <div
                    key={card.id}
                    className={`aspect-[3/4] rounded-2xl p-1.5 flex flex-col items-center justify-center font-black text-xl shadow-md border-2 bg-gradient-to-br ${
                      NUMBER_COLORS[card.number]
                    }`}
                  >
                    <span>{card.number}</span>
                  </div>
                );
              }

              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isBusted || isGameOver}
                  onClick={() => onRevealCenter(card.id)}
                  className="btn-tactile aspect-[3/4] rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 border-2 border-indigo-500 shadow-md flex items-center justify-center text-white/40 hover:scale-105 hover:text-white transition-all"
                  title="Revelar carta do centro"
                >
                  <Layers className="w-5 h-5" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. MÃOS DOS ADVERSÁRIOS (PEDIR MENOR OU MAIOR) */}
      <div className="w-full space-y-3">
        <span className="text-xs font-black uppercase tracking-wider text-neutral-500 block px-1">
          Mãos dos Participantes:
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {players.map((p) => {
            const isMe = p.id === currentTurnPlayerId;
            const hand = gameState.hands[p.id] || [];

            return (
              <div
                key={p.id}
                className={`p-4 rounded-3xl border-2 transition-all ${
                  isMe
                    ? "bg-brand-coral/5 border-brand-coral shadow-md"
                    : "bg-white dark:bg-[#1A1D27] border-[#E6E1D6] dark:border-[#292E3E]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl" role="img" aria-label="Avatar">
                      {p.avatarId === "panda" ? "🐼" : p.avatarId === "dragon" ? "🐲" : "🦊"}
                    </span>
                    <div>
                      <span className="font-black text-sm block text-[#1C1917] dark:text-[#F8FAFC]">
                        {p.nickname} {isMe ? "(Sua Vez)" : ""}
                      </span>
                      <span className="text-[11px] text-neutral-400">
                        {hand.length} {hand.length === 1 ? "carta restante" : "cartas restantes"}
                      </span>
                    </div>
                  </div>

                  {/* Botões para pedir Menor ou Maior */}
                  {!isBusted && !isGameOver && hand.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRevealHandExtreme(p.id, "min")}
                        className="btn-tactile px-2.5 py-1.5 rounded-xl bg-blue-500 text-white text-xs font-black border border-blue-700 flex items-center gap-1 hover:brightness-105"
                        title={`Pedir a menor carta de ${p.nickname}`}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Menor
                      </button>

                      <button
                        type="button"
                        onClick={() => onRevealHandExtreme(p.id, "max")}
                        className="btn-tactile px-2.5 py-1.5 rounded-xl bg-orange-500 text-white text-xs font-black border border-orange-700 flex items-center gap-1 hover:brightness-105"
                        title={`Pedir a maior carta de ${p.nickname}`}
                      >
                        Maior
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Exibição das Cartas da Mão */}
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {hand.map((card, idx) => {
                    // Se for o próprio jogador da vez na tela local: mostra as cartas
                    if (isMe) {
                      return (
                        <div
                          key={card.id}
                          className={`w-9 h-13 sm:w-11 sm:h-16 rounded-xl flex items-center justify-center font-black text-sm shadow-md border bg-gradient-to-br shrink-0 ${
                            NUMBER_COLORS[card.number]
                          }`}
                        >
                          {card.number}
                        </div>
                      );
                    }

                    // Se for adversário: cartas ficam de costas
                    return (
                      <div
                        key={card.id}
                        className="w-7 h-10 sm:w-8 sm:h-12 rounded-xl bg-gradient-to-br from-neutral-700 to-neutral-900 border border-neutral-600 shadow-sm shrink-0 flex items-center justify-center text-white/30 text-[10px]"
                      >
                        🂠
                      </div>
                    );
                  })}

                  {hand.length === 0 && (
                    <span className="text-xs text-neutral-400 italic">Mão vazia (sem cartas)</span>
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
