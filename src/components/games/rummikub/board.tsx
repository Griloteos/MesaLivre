"use client";

import * as React from "react";
import { RummikubState, RummikubPiece, RummikubColor } from "@/core/games/rummikub/types";
import { PlayerInfo } from "@/core/engine/types";
import { PrivacyShield } from "@/components/games/common/privacy-shield";
import {
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trophy,
  Copy,
  Scissors,
  Merge,
  Grid3x3,
} from "lucide-react";

interface RummikubBoardProps {
  gameState: RummikubState;
  players: PlayerInfo[];
  currentTurnPlayerId: string;
  isGameOver: boolean;
  onDrawFromReserve: () => void;
  onTakeFromTable: (pieceId: string, groupId: string) => void;
  onPlayPieces: (pieceIds: string[], tablePosition?: { groupId: string; index: number }) => void;
  onPassTurn: () => void;
  onSplitTable: (groupId: string, splitIndex: number) => void;
}

const COLOR_STYLES: Record<RummikubColor, { bg: string; border: string; shadow: string }> = {
  blue: {
    bg: "bg-gradient-to-br from-blue-400 to-blue-600",
    border: "border-blue-700",
    shadow: "shadow-[0_4px_0_#1d4ed8]",
  },
  red: {
    bg: "bg-gradient-to-br from-red-400 to-red-600",
    border: "border-red-700",
    shadow: "shadow-[0_4px_0_#b91c1c]",
  },
  yellow: {
    bg: "bg-gradient-to-br from-amber-300 to-amber-500",
    border: "border-amber-600",
    shadow: "shadow-[0_4px_0_#f59e0b]",
  },
  black: {
    bg: "bg-gradient-to-br from-neutral-700 to-neutral-900",
    border: "border-neutral-950",
    shadow: "shadow-[0_4px_0_#18181b]",
  },
  joker: {
    bg: "bg-gradient-to-br from-fuchsia-400 via-purple-500 to-indigo-500",
    border: "border-white",
    shadow: "shadow-[0_4px_0_#9333ea]",
  },
};

const COLOR_NAME: Record<RummikubColor, string> = {
  blue: "Azul",
  red: "Vermelho",
  yellow: "Amarelo",
  black: "Preto",
  joker: "Curinga",
};

function RummikubTile({
  piece,
  size = "normal",
  onClick,
  selected = false,
}: {
  piece: RummikubPiece;
  size?: "small" | "normal" | "large";
  onClick?: () => void;
  selected?: boolean;
}) {
  const { bg, border, shadow } = COLOR_STYLES[piece.color];
  const sizeClasses = {
    small: "w-10 h-16 text-sm",
    normal: "w-12 h-18 text-base",
    large: "w-16 h-24 text-lg",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`${sizeClasses[size]} relative rounded-lg ${bg} border ${border} ${shadow} flex flex-col items-center justify-center text-white font-black transition-transform ${
        selected
          ? "scale-110 ring-4 ring-blue-400 z-10"
          : "hover:scale-105"
      } ${!onClick ? "opacity-60 cursor-default" : "cursor-pointer"}`}
    >
      <div className="absolute top-0.5 left-1 text-[9px] font-bold uppercase opacity-80">
        {COLOR_NAME[piece.color]}
      </div>
      <div className="text-2xl font-black">{piece.number || "J"}</div>
      <div className="absolute bottom-0.5 right-1 text-[8px] opacity-80">
        {piece.origin === "rack" ? "R" : piece.origin === "table" ? "M" : "R"}
      </div>
    </button>
  );
}

function ReserveTiles({ count }: { count: number }) {
  return (
    <div className="flex items-center -space-x-4">
      {Array.from({ length: Math.min(5, count) }).map((_, i) => (
        <div
          key={i}
          className="w-10 h-16 rounded-lg bg-gradient-to-br from-neutral-600 to-neutral-800 border border-neutral-500 shadow-md"
          style={{ marginLeft: i > 0 ? -12 : 0 }}
        />
      ))}
      {count > 5 && (
        <div className="w-10 h-16 rounded-lg bg-neutral-400 flex items-center justify-center font-black text-xs text-white ml-[-12px]">
          +{count - 5}
        </div>
      )}
    </div>
  );
}

export function RummikubBoard({
  gameState,
  players,
  currentTurnPlayerId,
  isGameOver,
  onDrawFromReserve,
  onTakeFromTable,
  onPlayPieces,
  onPassTurn,
  onSplitTable,
}: RummikubBoardProps) {
  const currentPlayer = players.find((p) => p.id === currentTurnPlayerId);
  const [showPrivacyShield, setShowPrivacyShield] = React.useState(true);
  const [previousTurnPlayerId, setPreviousTurnPlayerId] = React.useState(currentTurnPlayerId);

  // Estado para seleção de peças
  const [selectedPieces, setSelectedPieces] = React.useState<string[]>([]);
  const [selectedGroup, setSelectedGroup] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (currentTurnPlayerId !== previousTurnPlayerId && !isGameOver) {
      setShowPrivacyShield(true);
      setSelectedPieces([]);
      setSelectedGroup(null);
      setPreviousTurnPlayerId(currentTurnPlayerId);
    }
  }, [currentTurnPlayerId, previousTurnPlayerId, isGameOver]);

  const getRackPieces = (playerId: string): RummikubPiece[] => {
    const pieceIds = gameState.racks[playerId] || [];
    return pieceIds
      .map((id) => gameState.pieces.find((p) => p.id === id))
      .filter((p): p is RummikubPiece => !!p);
  };

  const myPieces = getRackPieces(currentPlayer!.id);
  const reserveCount = gameState.reserveCount;
  const isMyTurn = currentPlayer!.id === currentTurnPlayerId;

  // Calcular pontuação
  const myScore = myPieces.reduce((sum, p) => {
    if (p.color === "joker") return sum + 20;
    return sum + (p.number || 0);
  }, 0);

  const canOpen = myScore >= 30;
  const hasOpened = gameState.roundOpenings[currentPlayer!.id];

  // Processar peças da mesa
  const tablePieces = gameState.pieces.filter((p) => p.origin === "table");
  const tableGroups = gameState.groups.map((group) => ({
    ...group,
    pieces: group.pieces.map((id) => gameState.pieces.find((p) => p.id === id)!),
  }));

  const handlePieceSelect = (pieceId: string, isTablePiece: boolean) => {
    if (!isMyTurn || isGameOver) return;

    const piece = gameState.pieces.find((p) => p.id === pieceId);
    if (!piece) return;

    if (isTablePiece && !hasOpened) {
      // Não pode pegar da mesa antes de abrir
      return;
    }

    if (selectedPieces.includes(pieceId)) {
      setSelectedPieces(selectedPieces.filter((id) => id !== pieceId));
    } else {
      setSelectedPieces([...selectedPieces, pieceId]);
    }
  };

  const handlePlaySelected = () => {
    if (selectedPieces.length === 0) return;
    onPlayPieces(selectedPieces);
    setSelectedPieces([]);
  };

  const handleGroupSelect = (groupId: string) => {
    if (!isMyTurn || isGameOver || !hasOpened) return;

    if (selectedGroup === groupId) {
      setSelectedGroup(null);
    } else {
      setSelectedGroup(groupId);
    }
  };

  const handleSplitAt = (splitIndex: number) => {
    if (!selectedGroup) return;
    onSplitTable(selectedGroup, splitIndex);
    setSelectedGroup(null);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto select-none space-y-6">
      {/* CORTINA DE PRIVACIDADE */}
      {showPrivacyShield && !isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-8 rounded-4xl bg-white dark:bg-[#1A1D27] border-4 border-orange-500 shadow-2xl text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center border-2 border-orange-300 dark:border-orange-800 shadow-inner">
              <Grid3x3 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 block">
                Sua vez de jogar
              </span>
              <h2 className="text-3xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
                {currentPlayer?.nickname}
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Passe o dispositivo para este jogador e verifique suas peças!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivacyShield(false)}
              className="btn-tactile w-full py-4 px-6 rounded-2xl bg-orange-600 text-white font-black text-base flex items-center justify-center gap-3 border-2 border-orange-800 shadow-lg hover:brightness-105"
            >
              <CheckCircle2 className="w-5 h-5" />
              Estou pronto, ver minhas peças!
            </button>
          </div>
        </div>
      )}

      {/* PLACAR DOS JOGADORES */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {players.map((p) => {
          const rackPieces = getRackPieces(p.id);
          const rackScore = rackPieces.reduce((sum, piece) => {
            if (piece.color === "joker") return sum + 20;
            return sum + (piece.number || 0);
          }, 0);
          const isTurn = p.id === currentTurnPlayerId;
          const isWinner = gameState.winnerId === p.id;

          return (
            <div
              key={p.id}
              className={`p-4 rounded-3xl border-2 transition-all flex flex-col justify-between ${
                isTurn
                  ? "bg-orange-50/80 dark:bg-orange-950/30 border-orange-500 ring-4 ring-orange-500/15 shadow-lg"
                  : "bg-white dark:bg-[#1A1D27] border-[#E6E1D6] dark:border-[#292E3E]"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-2xl border border-neutral-200 dark:border-neutral-700">
                    {p.avatarId === "panda"
                      ? "🐼"
                      : p.avatarId === "dragon"
                      ? "🐲"
                      : p.avatarId === "lion"
                      ? "🦁"
                      : "🦊"}
                  </div>
                  <div>
                    <div className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
                      {p.nickname}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      {isTurn ? "Jogando agora" : isWinner ? "Vencedor!" : "Aguardando"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-neutral-400 uppercase">Peças</div>
                  <div className="text-xl font-black font-mono text-orange-600">
                    {rackPieces.length}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <span className="text-xs font-semibold text-neutral-500">Pontos:</span>
                <span
                  className={`text-sm font-black font-mono ${
                    isWinner ? "text-emerald-600" : "text-neutral-700 dark:text-neutral-300"
                  }`}
                >
                  {isWinner ? `+${rackScore}` : rackScore}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* RESERVA (MONTANTE) */}
      <div className="w-full p-5 rounded-3xl bg-gradient-to-br from-orange-100 to-amber-100 dark:from-[#292524] dark:to-[#1c1917] border-2 border-orange-200 dark:border-neutral-800 shadow-inner">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
              Reserva de Peças
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {reserveCount} peças restantes no monte
            </p>
          </div>
          <ReserveTiles count={reserveCount} />
        </div>
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onDrawFromReserve}
            disabled={reserveCount === 0 || !isMyTurn || isGameOver}
            className="btn-tactile px-6 py-2.5 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-105 shadow-md"
          >
            <Plus className="w-4 h-4" />
            Comprar 1 peça da reserva
          </button>
        </div>
      </div>

      {/* MESA (PEÇAS JOGADAS) */}
      <div className="w-full p-6 rounded-4xl bg-gradient-to-br from-stone-50 to-orange-50 dark:from-[#262626] dark:to-[#1a1a1a] border-4 border-orange-200 dark:border-orange-900 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
              Mesa ({tableGroups.length} combinações)
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {hasOpened ? "✅ Já abriu" : canOpen ? "⚠️ Precisa abrir (30+ pontos)" : "❌ Não pode abrir ainda"}
            </p>
          </div>
          {selectedGroup && (
            <button
              type="button"
              onClick={() => setSelectedGroup(null)}
              className="text-xs px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold"
            >
              Cancelar seleção
            </button>
          )}
        </div>

        {/* Grupos na mesa */}
        <div className="space-y-3">
          {tableGroups.length === 0 ? (
            <div className="p-6 text-center rounded-2xl border-2 border-dashed border-orange-300 dark:border-orange-800 bg-white/50 dark:bg-black/20">
              <span className="text-sm text-orange-400 italic">
                Nenhuma peça jogada ainda. Forme seu primeiro grupo de 30+ pontos!
              </span>
            </div>
          ) : (
            tableGroups.map((group) => (
              <div
                key={group.id}
                className={`p-3 rounded-2xl bg-white dark:bg-neutral-800 border-2 transition-all ${
                  selectedGroup === group.id
                    ? "border-blue-500 ring-4 ring-blue-500/20"
                    : "border-neutral-200 dark:border-neutral-700"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    {group.type === "group" ? "Grupo (mesmo número)" : "Sequência (consecutiva)"}
                  </span>
                  <div className="flex items-center gap-2">
                    {isMyTurn && hasOpened && (
                      <button
                        type="button"
                        onClick={() => handleGroupSelect(group.id)}
                        className="text-xs px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold hover:bg-neutral-300 dark:hover:bg-neutral-600"
                      >
                        Selecionar
                      </button>
                    )}
                    <span className="text-[10px] font-mono text-neutral-400">{group.pieces.length} peças</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {group.pieces.map((piece, idx) => (
                    <RummikubTile
                      key={piece.id}
                      piece={piece}
                      size="small"
                      onClick={() => handlePieceSelect(piece.id, true)}
                      selected={selectedPieces.includes(piece.id)}
                    />
                  ))}
                </div>
                {selectedGroup === group.id && (
                  <div className="mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-700">
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">
                      Dividir grupo em:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {group.pieces.slice(1, group.pieces.length - 1).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSplitAt(idx + 1)}
                          className="text-[10px] px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold hover:bg-neutral-200 dark:hover:bg-neutral-600"
                        >
                          Após {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* SUORTE DO JOGADOR ATUAL */}
      <div className="w-full p-5 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-sm text-[#1C1917] dark:text-[#F8FAFC]">
            Suporte ({currentPlayer?.nickname})
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-400">Pontos:</span>
            <span className={`text-lg font-black font-mono ${isMyTurn ? "text-orange-600" : "text-neutral-700 dark:text-neutral-300"}`}>
              {myScore}
            </span>
          </div>
        </div>

        {/* Peças no suporte */}
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 mb-3">
          {myPieces.length === 0 ? (
            <div className="col-span-full p-3 text-center text-xs text-neutral-400 italic">
              Suporte vazio - você venceu!
            </div>
          ) : (
            myPieces.map((piece) => (
              <RummikubTile
                key={piece.id}
                piece={piece}
                size="small"
                onClick={() => handlePieceSelect(piece.id, false)}
                selected={selectedPieces.includes(piece.id)}
              />
            ))
          )}
        </div>

        {/* Controles */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
          <button
            type="button"
            onClick={handlePlaySelected}
            disabled={selectedPieces.length === 0 || !isMyTurn || isGameOver}
            className="btn-tactile px-5 py-2.5 rounded-xl bg-green-600 text-white font-bold text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-105 shadow-md flex-1"
          >
            <CheckCircle2 className="w-4 h-4" />
            Jogar ({selectedPieces.length} peças)
          </button>

          <button
            type="button"
            onClick={onPassTurn}
            disabled={!isMyTurn || isGameOver}
            className="btn-tactile px-5 py-2.5 rounded-xl bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 font-bold text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-300 dark:hover:bg-neutral-600 flex-1"
          >
            <ArrowRight className="w-4 h-4" />
            Passar vez
          </button>
        </div>
      </div>
    </div>
  );
}