"use client";

import * as React from "react";
import {
  TesouroDoDragaoState,
  TreasureCardType,
  ITEM_SET_REQUIREMENTS,
} from "@/core/games/tesouro-do-dragao/types";
import { PlayerInfo } from "@/core/engine/types";
import { calculateCollectableCards } from "@/core/games/tesouro-do-dragao/rules";
import { AVATARS } from "@/stores/use-player-store";
import {
  Sparkles,
  AlertOctagon,
  Flame,
  CheckCircle2,
  ArrowRight,
  Trophy,
  Crown,
} from "lucide-react";

interface TesouroDoDragaoBoardProps {
  gameState: TesouroDoDragaoState;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onRevealCard: (cardId: string) => void;
  onCollectAndPass: () => void;
  onDismissBust: () => void;
}

const ITEM_CONFIG: Record<
  TreasureCardType,
  { label: string; emoji: string; bgClass: string; borderClass: string }
> = {
  dragon: {
    label: "Dragão",
    emoji: "🐲",
    bgClass: "bg-gradient-to-br from-amber-400 to-orange-600 text-white",
    borderClass: "border-amber-600 ring-2 ring-amber-400/40",
  },
  chest: {
    label: "Baú",
    emoji: "📦",
    bgClass: "bg-gradient-to-br from-yellow-600 to-amber-800 text-white",
    borderClass: "border-yellow-700",
  },
  ring: {
    label: "Anel",
    emoji: "💍",
    bgClass: "bg-gradient-to-br from-emerald-500 to-teal-700 text-white",
    borderClass: "border-emerald-600",
  },
  candelabrum: {
    label: "Candelabro",
    emoji: "🕯️",
    bgClass: "bg-gradient-to-br from-amber-300 to-yellow-600 text-neutral-900",
    borderClass: "border-amber-500",
  },
  ball: {
    label: "Bola",
    emoji: "⚽",
    bgClass: "bg-gradient-to-br from-blue-400 to-indigo-600 text-white",
    borderClass: "border-blue-600",
  },
  car: {
    label: "Carro",
    emoji: "🚗",
    bgClass: "bg-gradient-to-br from-red-500 to-rose-700 text-white",
    borderClass: "border-red-600",
  },
  doll: {
    label: "Boneca",
    emoji: "🧸", // Ursinho / Boneca com suporte universal em todos os navegadores
    bgClass: "bg-gradient-to-br from-purple-400 to-pink-600 text-white",
    borderClass: "border-purple-600",
  },
  spider: {
    label: "Aranha",
    emoji: "🕷️",
    bgClass: "bg-gradient-to-br from-neutral-800 to-black text-red-400",
    borderClass: "border-red-600 ring-2 ring-red-500/50",
  },
};

export function TesouroDoDragaoBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onRevealCard,
  onCollectAndPass,
  onDismissBust,
}: TesouroDoDragaoBoardProps) {
  const isBusted = gameState.turnStatus === "busted";
  const isDragonChain = gameState.turnStatus === "dragon_chain";

  const collectableCardIds = React.useMemo(() => {
    return calculateCollectableCards(gameState);
  }, [gameState]);

  // Contagem regressiva visual de 2.5s no bust
  const [countdown, setCountdown] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (isBusted) {
      setCountdown(2.5);
      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const remaining = Math.max(0, 2.5 - elapsed);
        setCountdown(Number(remaining.toFixed(1)));

        if (remaining <= 0) {
          clearInterval(interval);
          setCountdown(null);
          onDismissBust();
        }
      }, 100);

      return () => clearInterval(interval);
    } else {
      setCountdown(null);
    }
  }, [isBusted, onDismissBust]);

  // Identifica a maior pontuação atual para exibir a coroa de líder
  const maxScore = Math.max(
    ...players.map((p) => gameState.collectedCards[p.id]?.length || 0),
    0
  );

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto select-none space-y-6">
      {/* 1. PLACAR ILUSTRATIVO, CHAMATIVO E GAMIFICADO */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-black uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500" />
            Tesouros dos Jogadores
          </span>
          <span className="text-xs font-bold text-neutral-400">
            {players.length} participantes na caverna
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full">
          {players.map((p) => {
            const cardIds = gameState.collectedCards[p.id] || [];
            const count = cardIds.length;
            const isTurn = p.id === currentTurnPlayerId;
            const isLeader = count === maxScore && maxScore > 0;
            const avatar = AVATARS.find((a) => a.id === p.avatarId);

            // Conta quantos de cada item o jogador já acumulou
            const itemsHeld: Partial<Record<TreasureCardType, number>> = {};
            cardIds.forEach((cid) => {
              const card = gameState.cards.find((c) => c.id === cid);
              if (card) {
                itemsHeld[card.type] = (itemsHeld[card.type] || 0) + 1;
              }
            });

            return (
              <div
                key={p.id}
                className={`p-3.5 rounded-3xl border-2 transition-all flex flex-col justify-between relative shadow-sm ${
                  isTurn
                    ? "bg-white dark:bg-[#1A1D27] border-brand-coral ring-4 ring-brand-coral/25 shadow-md scale-102"
                    : "bg-white/80 dark:bg-[#1A1D27]/80 border-[#E6E1D6] dark:border-[#292E3E]"
                }`}
              >
                {/* Badge de Turno Ativo */}
                {isTurn && (
                  <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-brand-coral text-white font-black text-[9px] uppercase tracking-wider shadow">
                    Vez Agora
                  </span>
                )}

                {/* Cabeçalho do Card: Avatar e Nome */}
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-inner border ${
                      isTurn
                        ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-800"
                        : "bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700"
                    }`}
                  >
                    {avatar?.emoji || "🦊"}
                  </div>

                  <div className="overflow-hidden">
                    <div className="flex items-center gap-1">
                      <span className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC] truncate">
                        {p.nickname}
                      </span>
                      {isLeader && (
                        <Crown
                          className="w-4 h-4 text-amber-500 shrink-0 fill-amber-400"
                          title="Líder atual!"
                        />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-neutral-400 block">
                      {isTurn ? "Jogando..." : "Aguardando"}
                    </span>
                  </div>
                </div>

                {/* Pontuação Chamativa em Destaque */}
                <div className="mt-3 pt-2.5 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-black font-mono text-brand-coral dark:text-orange-400">
                      {count}
                    </span>
                    <span className="text-xs font-bold text-neutral-600 dark:text-neutral-400">
                      {count === 1 ? "carta" : "cartas"}
                    </span>
                  </div>

                  {/* Mini Galeria dos Ícones Coletados */}
                  <div className="flex items-center gap-1 overflow-x-auto max-w-[100px]">
                    {Object.entries(itemsHeld).map(([type, qty]) => (
                      <span
                        key={type}
                        className="text-xs px-1.5 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 font-bold"
                        title={`${qty}x ${ITEM_CONFIG[type as TreasureCardType]?.label}`}
                      >
                        {ITEM_CONFIG[type as TreasureCardType]?.emoji}
                        <span className="text-[10px] ml-0.5">{qty}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. BARRA DE STATUS DO TURNO & AÇÕES */}
      <div className="w-full p-4 rounded-3xl bg-[#F0EBE1] dark:bg-[#1C202C] border-2 border-[#D5CEC0] dark:border-[#2D3346] shadow-md space-y-3">
        {/* Banner de Erro (Bust) */}
        {isBusted && (
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-3xl bg-red-500/20 border-2 border-red-500 text-red-800 dark:text-red-200 gap-3 animate-fade-in shadow-md">
            <div className="flex items-start gap-3 text-sm">
              <AlertOctagon className="w-6 h-6 text-red-500 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <span className="font-black block text-base">
                  {gameState.bustReason === "spider"
                    ? "🕷️ ARANHA ENCONTRADA!"
                    : "❌ ITEM DIVERGENTE!"}
                </span>
                <span className="text-xs font-semibold leading-relaxed">
                  {gameState.bustReason === "spider" ? (
                    <>
                      A aranha foi eliminada do jogo!{" "}
                      {gameState.cardsLostToSpider && gameState.cardsLostToSpider > 0 ? (
                        <strong className="text-red-600 dark:text-red-400">
                          {players.find((p) => p.id === gameState.spiderVictimPlayerId)?.nickname} perdeu todos os seus {gameState.cardsLostToSpider} pontos e as cartas voltaram para a caverna!
                        </strong>
                      ) : (
                        "O jogador perdeu a vez sem recolher tesouros."
                      )}
                    </>
                  ) : (
                    <>
                      Você começou com{" "}
                      <strong>
                        {ITEM_CONFIG[gameState.mismatchInfo?.firstType || "ball"].label}
                      </strong>{" "}
                      e depois virou{" "}
                      <strong>
                        {ITEM_CONFIG[gameState.mismatchInfo?.secondType || "car"].label}
                      </strong>
                      . Sua jogada encerra imediatamente!
                    </>
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismissBust}
              className="btn-tactile px-5 py-2.5 rounded-2xl bg-red-600 text-white text-xs sm:text-sm font-black border-2 border-red-800 flex items-center gap-2 shrink-0 hover:brightness-110 shadow"
            >
              <span>Passar a Vez</span>
              {countdown !== null && (
                <span className="font-mono bg-red-700/60 px-1.5 py-0.5 rounded-md">
                  {countdown}s
                </span>
              )}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Banner de Cadeia de Dragões */}
        {isDragonChain && !isBusted && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-amber-500/20 border-2 border-amber-500 text-amber-800 dark:text-amber-300 text-xs font-black animate-pulse">
            <Flame className="w-4 h-4 text-orange-500 shrink-0" />
            <span>
              🔥 CADEIA DE DRAGÕES ATIVA! Continue virando apenas dragões ou pare agora para recolher todos os dragões virados!
            </span>
          </div>
        )}

        {/* Painel de Controle: Cartas Reveladas & Botão Parar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <span>Cartas viradas neste turno:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-neutral-800 font-mono font-bold text-neutral-900 dark:text-neutral-100 shadow-sm">
              {gameState.revealedCardIds.length}
            </span>

            {collectableCardIds.length > 0 && !isBusted && (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 ml-2">
                <CheckCircle2 className="w-4 h-4" />
                {collectableCardIds.length} cartas prontas para recolher!
              </span>
            )}
          </div>

          {!isBusted && !isGameOver && gameState.revealedCardIds.length > 0 && (
            <button
              type="button"
              onClick={onCollectAndPass}
              className={`btn-tactile px-6 py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all ${
                collectableCardIds.length > 0
                  ? "bg-emerald-600 text-white border-2 border-emerald-800 hover:brightness-105 shadow-md animate-pulse"
                  : "bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-600 hover:bg-neutral-300"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {collectableCardIds.length > 0
                  ? `Parar e Recolher (${collectableCardIds.length} ${
                      collectableCardIds.length === 1 ? "carta" : "cartas"
                    })`
                  : "Encerrar Turno (Sem coleta)"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 3. GRADE PRINCIPAL DE 48 CARTAS (6 Colunas x 8 Linhas) */}
      <div className="w-full p-3 sm:p-5 rounded-4xl bg-gradient-to-br from-amber-950/20 via-neutral-100 to-amber-900/10 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900 border-4 border-amber-950/30 dark:border-amber-900/30 shadow-2xl">
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 sm:gap-2.5">
          {gameState.cards.map((card) => {
            const isRevealed = gameState.revealedCardIds.includes(card.id);
            const isSpiderRemoved = card.collectedBy === "spider_removed";
            const isCollected = card.collectedBy !== null && !isSpiderRemoved;
            const canClick =
              !isGameOver &&
              !isBusted &&
              !isCollected &&
              !isSpiderRemoved &&
              !isRevealed;

            const config = ITEM_CONFIG[card.type];
            const isCollectable = collectableCardIds.includes(card.id);

            // 1. Aranha Eliminada do Jogo
            if (isSpiderRemoved) {
              return (
                <div
                  key={card.id}
                  className="aspect-[3/4] rounded-2xl border-2 border-dashed border-red-500/30 bg-red-950/10 flex flex-col items-center justify-center opacity-40 pointer-events-none"
                  title="Aranha eliminada do jogo"
                >
                  <span className="text-base grayscale">🕷️</span>
                  <span className="text-[8px] font-black uppercase text-red-500 mt-1">
                    Eliminada
                  </span>
                </div>
              );
            }

            // 2. Carta Coletada por Algum Jogador
            if (isCollected) {
              return (
                <div
                  key={card.id}
                  className="aspect-[3/4] rounded-2xl border-2 border-dashed border-neutral-300/40 dark:border-neutral-800/40 bg-neutral-100/30 dark:bg-neutral-900/20 opacity-30 flex items-center justify-center pointer-events-none"
                >
                  <span className="text-[10px] text-neutral-400">✓</span>
                </div>
              );
            }

            // 3. Carta Virada para Cima (Revelada neste turno)
            if (isRevealed) {
              return (
                <div
                  key={card.id}
                  className={`aspect-[3/4] p-1.5 rounded-2xl border-2 shadow-lg flex flex-col items-center justify-between transition-all duration-300 ${config.bgClass} ${config.borderClass} ${
                    isCollectable ? "ring-4 ring-emerald-400 scale-105" : ""
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-90 truncate max-w-full">
                    {config.label}
                  </span>
                  <span className="text-2xl sm:text-3xl filter drop-shadow">
                    {config.emoji}
                  </span>
                  <span className="text-[9px] font-bold opacity-80 font-mono">
                    {card.type === "dragon"
                      ? "Cadeia"
                      : card.type === "spider"
                      ? "Perde"
                      : card.type === "ring"
                      ? "Conj. 1"
                      : `Conj. ${ITEM_SET_REQUIREMENTS[card.type]}`}
                  </span>
                </div>
              );
            }

            // 4. Carta Virada para Baixo (Pronta para virar)
            return (
              <button
                key={card.id}
                type="button"
                disabled={!canClick}
                onClick={() => {
                  if (canClick) {
                    onRevealCard(card.id);
                  }
                }}
                className={`btn-tactile aspect-[3/4] rounded-2xl border-2 transition-all flex flex-col items-center justify-center ${
                  canClick
                    ? "border-amber-700/60 dark:border-amber-800/60 bg-gradient-to-br from-amber-700 via-amber-800 to-amber-950 text-amber-200 hover:scale-105 hover:border-amber-400 cursor-pointer shadow-md"
                    : "border-neutral-300 dark:border-neutral-800 bg-neutral-200 dark:bg-neutral-800 opacity-60 cursor-not-allowed"
                }`}
                title={canClick ? "Clique para virar esta carta" : undefined}
              >
                <div className="w-6 h-6 rounded-full border border-amber-500/40 flex items-center justify-center text-[10px] text-amber-300/80 font-black">
                  ?
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
