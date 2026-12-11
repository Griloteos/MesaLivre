"use client";

import * as React from "react";
import {
  UltimateTicTacToeState,
  CellMark,
  MiniBoardWinner,
} from "@/core/games/ultimate-tic-tac-toe/types";
import { PlayerInfo } from "@/core/engine/types";
import { X, Circle, Sparkles } from "lucide-react";

interface UltimateTicTacToeBoardProps {
  gameState: UltimateTicTacToeState;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onMakeMove: (boardIndex: number, cellIndex: number) => void;
}

export function UltimateTicTacToeBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onMakeMove,
}: UltimateTicTacToeBoardProps) {
  const p1 = players[0];
  const isP1 = currentTurnPlayerId === p1?.id;
  const currentSymbol: "X" | "O" = isP1 ? "X" : "O";

  const isMiniBoardPlayable = (bIndex: number): boolean => {
    if (isGameOver) return false;
    // Minitabuleiro já encerrado não pode receber jogadas
    if (gameState.miniBoardStatus[bIndex] !== null) return false;
    // Se houver um minitabuleiro específico ativo, só ele é jogável
    if (gameState.activeBoardIndex !== null) {
      return gameState.activeBoardIndex === bIndex;
    }
    // Caso de escolha livre (free move): qualquer minitabuleiro não resolvido é jogável
    return true;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto select-none space-y-4">
      {/* Indicador de Status do Lance */}
      <div className="w-full flex items-center justify-between px-2 py-1.5 rounded-2xl bg-white/70 dark:bg-[#1A1D27]/70 backdrop-blur-md border border-[#E6E1D6] dark:border-[#292E3E] text-xs font-bold text-neutral-600 dark:text-neutral-300">
        <span className="flex items-center gap-1.5">
          {gameState.activeBoardIndex === null ? (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold animate-pulse">
              <Sparkles className="w-3.5 h-3.5" /> Escolha Livre: jogue em qualquer quadrante aberto!
            </span>
          ) : (
            <span>
              Minitabuleiro Obrigatório:{" "}
              <strong className="text-brand-coral font-black">
                #{gameState.activeBoardIndex + 1}
              </strong>
            </span>
          )}
        </span>
        <span className="text-neutral-400">
          Lance #{gameState.moveCount + 1}
        </span>
      </div>

      {/* Grade Global 3×3 dos Minitabuleiros */}
      <div className="w-full aspect-square p-3 sm:p-4 rounded-4xl bg-white dark:bg-[#151821] shadow-2xl border-4 border-[#D5CEC0] dark:border-[#292E3E] grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {Array.from({ length: 9 }).map((_, boardIndex) => {
          const playable = isMiniBoardPlayable(boardIndex);
          const boardWinner = gameState.miniBoardStatus[boardIndex];
          const isWinningGlobal =
            gameState.winningGlobalLine &&
            gameState.winningGlobalLine.includes(boardIndex);

          return (
            <div
              key={`mini-board-${boardIndex}`}
              className={`relative aspect-square rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 border-2 transition-all duration-200 flex flex-col justify-between ${
                isWinningGlobal
                  ? "border-amber-400 bg-amber-500/10 dark:bg-amber-500/20 shadow-lg ring-4 ring-amber-400 animate-pulse"
                  : playable
                  ? "border-brand-coral/80 bg-orange-50/40 dark:bg-orange-950/20 shadow-md ring-2 ring-brand-coral/40"
                  : "border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 opacity-90"
              }`}
            >
              {/* Overlay de Conquista do Minitabuleiro */}
              {boardWinner ? (
                <div
                  className={`absolute inset-0 rounded-2xl sm:rounded-3xl z-20 flex items-center justify-center backdrop-blur-[2px] transition-all animate-fade-in ${
                    boardWinner === "X"
                      ? "bg-blue-500/85 text-white shadow-inner"
                      : boardWinner === "O"
                      ? "bg-rose-500/85 text-white shadow-inner"
                      : "bg-neutral-600/85 text-neutral-200"
                  }`}
                >
                  {boardWinner === "X" ? (
                    <X className="w-16 h-16 sm:w-24 sm:h-24 stroke-[3.5] drop-shadow-md animate-scale-in" />
                  ) : boardWinner === "O" ? (
                    <Circle className="w-14 h-14 sm:w-20 sm:h-20 stroke-[3.5] drop-shadow-md animate-scale-in" />
                  ) : (
                    <span className="text-xl sm:text-2xl font-black uppercase tracking-widest opacity-80">
                      Empate
                    </span>
                  )}
                </div>
              ) : null}

              {/* Grade Interna 3×3 do Minitabuleiro */}
              <div className="grid grid-cols-3 gap-1 sm:gap-1.5 w-full h-full">
                {Array.from({ length: 9 }).map((_, cellIndex) => {
                  const cellMark = gameState.boards[boardIndex][cellIndex];
                  const isLast =
                    gameState.lastMove?.boardIndex === boardIndex &&
                    gameState.lastMove?.cellIndex === cellIndex;

                  const canClick = playable && cellMark === null && !boardWinner;

                  return (
                    <button
                      key={`cell-${boardIndex}-${cellIndex}`}
                      type="button"
                      disabled={!canClick}
                      onClick={() => {
                        if (canClick) {
                          onMakeMove(boardIndex, cellIndex);
                        }
                      }}
                      className={`relative aspect-square rounded-lg sm:rounded-xl flex items-center justify-center transition-all ${
                        canClick
                          ? "bg-white dark:bg-neutral-800 hover:bg-orange-100 dark:hover:bg-neutral-700 shadow-sm hover:scale-105 active:scale-95 cursor-pointer border border-neutral-200 dark:border-neutral-700"
                          : "bg-neutral-100/70 dark:bg-neutral-800/40 cursor-not-allowed border border-transparent"
                      } ${
                        isLast
                          ? "ring-2 ring-brand-coral shadow-md"
                          : ""
                      }`}
                    >
                      {cellMark === "X" ? (
                        <X className="w-5 h-5 sm:w-7 sm:h-7 text-blue-500 stroke-[3.5] drop-shadow-sm" />
                      ) : cellMark === "O" ? (
                        <Circle className="w-4 h-4 sm:w-6 sm:h-6 text-rose-500 stroke-[3.5] drop-shadow-sm" />
                      ) : canClick ? (
                        <span className="opacity-0 hover:opacity-25 text-neutral-400 font-black text-sm">
                          {currentSymbol}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Rótulo numérico sutil do Minitabuleiro */}
              <span className="absolute bottom-1 right-2 text-[9px] font-bold text-neutral-300 dark:text-neutral-600 pointer-events-none">
                #{boardIndex + 1}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
