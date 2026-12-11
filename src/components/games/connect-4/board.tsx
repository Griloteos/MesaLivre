"use client";

import * as React from "react";
import { Connect4State, BOARD_ROWS, BOARD_COLS } from "@/core/games/connect-4/types";
import { PlayerInfo } from "@/core/engine/types";

interface Connect4BoardProps {
  gameState: Connect4State;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onDropToken: (col: number) => void;
}

export function Connect4Board({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onDropToken,
}: Connect4BoardProps) {
  const [hoveredCol, setHoveredCol] = React.useState<number | null>(null);

  const p1 = players[0];
  const isP1 = currentTurnPlayerId === p1?.id;
  const currentTurnColorClass = isP1 ? "bg-blue-500" : "bg-red-500";

  const isWinningCell = (r: number, c: number): boolean => {
    if (!gameState.winningCells) return false;
    return gameState.winningCells.some(([wr, wc]) => wr === r && wc === c);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto select-none">
      {/* Guia de Mira Superior (Hover Indicator) */}
      <div className="grid grid-cols-7 gap-2 sm:gap-3 w-full mb-2 h-10 px-2 sm:px-4">
        {Array.from({ length: BOARD_COLS }).map((_, col) => {
          const isColFull = gameState.board[0][col] !== null;
          const showHover = hoveredCol === col && !isGameOver && !isColFull;

          return (
            <div
              key={`indicator-${col}`}
              className="flex items-center justify-center"
            >
              {showHover && (
                <div
                  className={`w-7 h-7 sm:w-10 sm:h-10 rounded-full ${currentTurnColorClass} shadow-md animate-bounce opacity-85 border-2 border-white/50 transition-all`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Grade Principal do Tabuleiro */}
      <div className="w-full p-3 sm:p-5 rounded-4xl bg-gradient-to-b from-blue-600 to-indigo-800 shadow-2xl border-4 border-blue-900 relative overflow-hidden">
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {Array.from({ length: BOARD_COLS }).map((_, col) => {
            const isColFull = gameState.board[0][col] !== null;

            return (
              <div
                key={`col-${col}`}
                onClick={() => {
                  if (!isGameOver && !isColFull) {
                    onDropToken(col);
                  }
                }}
                onMouseEnter={() => setHoveredCol(col)}
                onMouseLeave={() => setHoveredCol(null)}
                className={`flex flex-col gap-2 sm:gap-3 rounded-2xl transition-colors ${
                  !isGameOver && !isColFull
                    ? "cursor-pointer hover:bg-white/10"
                    : "cursor-not-allowed"
                }`}
              >
                {Array.from({ length: BOARD_ROWS }).map((_, row) => {
                  const cell = gameState.board[row][col];
                  const isWinner = isWinningCell(row, col);
                  const isLastDrop =
                    gameState.lastDrop?.row === row &&
                    gameState.lastDrop?.col === col;

                  return (
                    <div
                      key={`cell-${row}-${col}`}
                      className="relative aspect-square rounded-full bg-slate-900/60 shadow-inner flex items-center justify-center border border-black/30"
                    >
                      {cell ? (
                        <div
                          key={`token-${row}-${col}-${cell}`}
                          style={
                            isLastDrop
                              ? ({
                                  "--drop-distance": row + 1,
                                  "--drop-duration": `${0.22 + row * 0.05}s`,
                                } as React.CSSProperties)
                              : undefined
                          }
                          className={`w-[88%] h-[88%] rounded-full shadow-md flex items-center justify-center border-2 border-white/30 z-10 ${
                            cell === p1?.id
                              ? "bg-gradient-to-br from-blue-400 to-blue-600"
                              : "bg-gradient-to-br from-red-400 to-red-600"
                          } ${
                            isWinner
                              ? "ring-4 ring-amber-300 scale-105 animate-pulse"
                              : ""
                          } ${isLastDrop ? "animate-drop-token" : ""}`}
                        >
                          {/* Relevo concêntrico da ficha */}
                          <div className="w-1/2 h-1/2 rounded-full border border-black/20" />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
