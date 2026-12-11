"use client";

import * as React from "react";
import {
  NhacNhacState,
  GobblerPiece,
} from "@/core/games/nhac-nhac/types";
import { PlayerInfo } from "@/core/engine/types";
import { getTopPiece, canPlaceOnCell } from "@/core/games/nhac-nhac/rules";
import { AlertTriangle } from "lucide-react";

interface NhacNhacBoardProps {
  gameState: NhacNhacState;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onMakeMove: (action: {
    source: "reserve" | "board";
    toIndex: number;
    pieceId?: string;
    fromIndex?: number;
  }) => void;
}

export function NhacNhacBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onMakeMove,
}: NhacNhacBoardProps) {
  const p1 = players[0];
  const p2 = players[1];

  // Estado de seleção local da interface (não afeta o turno do motor até a jogada ser feita)
  const [selected, setSelected] = React.useState<{
    source: "reserve" | "board";
    piece: GobblerPiece;
    fromIndex?: number;
  } | null>(null);

  // Limpa a seleção local sempre que o turno do jogo mudar
  React.useEffect(() => {
    setSelected(null);
  }, [currentTurnPlayerId]);

  const p1Reserve = gameState.reserve[p1?.id] || [];
  const p2Reserve = gameState.reserve[p2?.id] || [];

  const renderPiece = (
    piece: GobblerPiece,
    isSelected: boolean,
    isWinner: boolean
  ) => {
    const isBlue = piece.color === "blue";
    const size = piece.size;

    // Escalas de tamanho táteis
    const sizeClasses =
      size === "large"
        ? "w-14 h-14 sm:w-16 sm:h-16 text-2xl"
        : size === "medium"
        ? "w-11 h-11 sm:w-13 sm:h-13 text-xl"
        : "w-8 h-8 sm:w-9 sm:h-9 text-base";

    const colorClasses = isBlue
      ? "bg-gradient-to-tr from-blue-600 to-cyan-400 text-white border-2 border-blue-700 shadow-blue-500/40"
      : "bg-gradient-to-tr from-orange-600 to-amber-400 text-white border-2 border-orange-700 shadow-orange-500/40";

    return (
      <div
        className={`rounded-full flex items-center justify-center font-black shadow-lg transition-all duration-200 ${sizeClasses} ${colorClasses} ${
          isSelected ? "ring-4 ring-yellow-400 scale-110 animate-bounce" : ""
        } ${isWinner ? "ring-4 ring-amber-300 scale-105 animate-pulse" : ""}`}
      >
        <span className="filter drop-shadow-sm pointer-events-none select-none">
          {size === "large" ? "😲" : size === "medium" ? "😄" : "🙂"}
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto select-none space-y-5">
      {/* Aviso Crítico de Linha Revelada ao Levantar Peça */}
      {gameState.revealedOpponentWin && (
        <div className="w-full p-3.5 rounded-2xl bg-amber-500/20 border-2 border-amber-500 text-amber-700 dark:text-amber-300 flex items-center justify-center gap-2 text-sm font-black animate-bounce shadow-md">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          Atenção! Ao levantar a peça, uma linha de 3 do adversário foi exposta!
        </div>
      )}

      {/* Bandeja de Peças do Jogador 1 (Azul) */}
      <div
        className={`w-full p-3.5 rounded-3xl border-2 transition-all ${
          currentTurnPlayerId === p1?.id && !isGameOver
            ? "bg-blue-50 dark:bg-blue-950/40 border-blue-400 dark:border-blue-700 shadow-md ring-2 ring-blue-400/20"
            : "bg-neutral-50/70 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-800 opacity-80"
        } flex items-center justify-between`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`w-3 h-3 rounded-full bg-blue-500 ${
              currentTurnPlayerId === p1?.id ? "animate-pulse ring-2 ring-blue-300" : ""
            }`}
          />
          <span className="text-xs sm:text-sm font-black text-blue-900 dark:text-blue-300">
            {p1?.nickname} (Azul):
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {p1Reserve.map((piece) => {
            const isSelected = selected?.piece.id === piece.id;
            const canSelect = currentTurnPlayerId === p1?.id && !isGameOver;

            return (
              <button
                key={piece.id}
                type="button"
                disabled={!canSelect}
                onClick={() => {
                  if (isSelected) {
                    setSelected(null);
                  } else if (canSelect) {
                    setSelected({ source: "reserve", piece });
                  }
                }}
                className={`p-1 rounded-2xl transition-transform ${
                  canSelect ? "hover:scale-110 cursor-pointer" : "opacity-60 cursor-not-allowed"
                }`}
                title={canSelect ? "Clique para selecionar esta peça" : undefined}
              >
                {renderPiece(piece, isSelected, false)}
              </button>
            );
          })}
          {p1Reserve.length === 0 && (
            <span className="text-xs text-neutral-400 italic">Sem peças na reserva</span>
          )}
        </div>
      </div>

      {/* Tabuleiro 3×3 Principal */}
      <div className="w-full aspect-square max-w-[420px] p-4 sm:p-5 rounded-4xl bg-[#F0EBE1] dark:bg-[#1C202C] shadow-2xl border-4 border-[#D5CEC0] dark:border-[#2D3346] grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, cellIndex) => {
          const stack = gameState.board[cellIndex];
          const topPiece = getTopPiece(stack);
          const isWinning =
            gameState.winningLine && gameState.winningLine.includes(cellIndex);

          // Verifica se pode jogar a peça selecionada nesta casa
          const canDropSelected =
            selected &&
            !isGameOver &&
            canPlaceOnCell(selected.piece, stack) &&
            selected.fromIndex !== cellIndex;

          const isTopPieceSelected =
            selected && selected.piece.id === topPiece?.id;

          const canSelectTopPiece =
            topPiece &&
            topPiece.playerId === currentTurnPlayerId &&
            !isGameOver &&
            !selected;

          return (
            <div
              key={`cell-${cellIndex}`}
              onClick={() => {
                if (canDropSelected && selected) {
                  onMakeMove({
                    source: selected.source,
                    toIndex: cellIndex,
                    pieceId: selected.piece.id,
                    fromIndex: selected.fromIndex,
                  });
                  setSelected(null);
                } else if (isTopPieceSelected) {
                  setSelected(null);
                } else if (canSelectTopPiece && topPiece) {
                  setSelected({
                    source: "board",
                    piece: topPiece,
                    fromIndex: cellIndex,
                  });
                }
              }}
              className={`relative aspect-square rounded-3xl flex items-center justify-center transition-all duration-200 border-2 ${
                isWinning
                  ? "border-amber-400 bg-amber-400/20 shadow-lg ring-4 ring-amber-400 animate-pulse"
                  : canDropSelected
                  ? "border-dashed border-emerald-500 bg-emerald-500/15 cursor-pointer scale-105 shadow-md"
                  : canSelectTopPiece
                  ? "border-neutral-300 dark:border-neutral-700 bg-white/60 dark:bg-neutral-800/60 hover:border-brand-coral cursor-pointer shadow-sm"
                  : "border-neutral-300 dark:border-neutral-700 bg-white/40 dark:bg-neutral-800/40"
              }`}
            >
              {topPiece ? (
                <div className="relative">
                  {renderPiece(topPiece, Boolean(isTopPieceSelected), Boolean(isWinning))}
                  {/* Indicador de pilha (quantas peças estão embaixo) */}
                  {stack.length > 1 && (
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-black/70 text-white font-mono text-[10px] font-bold shadow-md">
                      +{stack.length - 1}
                    </span>
                  )}
                </div>
              ) : canDropSelected ? (
                <span className="w-4 h-4 rounded-full border-2 border-dashed border-emerald-500 animate-ping" />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Bandeja de Peças do Jogador 2 (Laranja) */}
      <div
        className={`w-full p-3.5 rounded-3xl border-2 transition-all ${
          currentTurnPlayerId === p2?.id && !isGameOver
            ? "bg-orange-50 dark:bg-orange-950/40 border-orange-400 dark:border-orange-700 shadow-md ring-2 ring-orange-400/20"
            : "bg-neutral-50/70 dark:bg-neutral-900/40 border-neutral-200 dark:border-neutral-800 opacity-80"
        } flex items-center justify-between`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`w-3 h-3 rounded-full bg-orange-500 ${
              currentTurnPlayerId === p2?.id ? "animate-pulse ring-2 ring-orange-300" : ""
            }`}
          />
          <span className="text-xs sm:text-sm font-black text-orange-900 dark:text-orange-300">
            {p2?.nickname} (Laranja):
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {p2Reserve.map((piece) => {
            const isSelected = selected?.piece.id === piece.id;
            const canSelect = currentTurnPlayerId === p2?.id && !isGameOver;

            return (
              <button
                key={piece.id}
                type="button"
                disabled={!canSelect}
                onClick={() => {
                  if (isSelected) {
                    setSelected(null);
                  } else if (canSelect) {
                    setSelected({ source: "reserve", piece });
                  }
                }}
                className={`p-1 rounded-2xl transition-transform ${
                  canSelect ? "hover:scale-110 cursor-pointer" : "opacity-60 cursor-not-allowed"
                }`}
                title={canSelect ? "Clique para selecionar esta peça" : undefined}
              >
                {renderPiece(piece, isSelected, false)}
              </button>
            );
          })}
          {p2Reserve.length === 0 && (
            <span className="text-xs text-neutral-400 italic">Sem peças na reserva</span>
          )}
        </div>
      </div>
    </div>
  );
}
