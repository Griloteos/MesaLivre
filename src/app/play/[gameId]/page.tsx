"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { GAMES_CATALOG } from "@/core/games/catalog";
import { getGameDefinition } from "@/core/games/registry";
import { usePlayerStore, AVATARS } from "@/stores/use-player-store";
import { PlayerInfo, GameSessionState } from "@/core/engine/types";
import { GameSessionManager } from "@/core/engine/session-manager";
import { LocalTransport } from "@/core/transports/local-transport";
import { RealtimeTransport } from "@/core/transports/realtime-transport";
import { Connect4Board } from "@/components/games/connect-4/board";
import { UltimateTicTacToeBoard } from "@/components/games/ultimate-tic-tac-toe/board";
import { NhacNhacBoard } from "@/components/games/nhac-nhac/board";
import { TesouroDoDragaoBoard } from "@/components/games/tesouro-do-dragao/board";
import { TrioBoard } from "@/components/games/trio/board";
import { RummikubBoard } from "@/components/games/rummikub/board";
import { TurnHeader } from "@/components/games/common/turn-header";
import { GameOverModal } from "@/components/games/common/game-over-modal";
import { RoomLobby } from "@/components/lobby/room-lobby";
import {
  ArrowLeft,
  Gamepad2,
  Wifi,
  Globe,
  Play,
  Copy,
  Check,
  BookOpen,
  X,
  LogIn,
  Trash2,
  UserPlus,
} from "lucide-react";

type PlayMode = "local_pass" | "local_wifi" | "online";

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;

  const game = React.useMemo(
    () => GAMES_CATALOG.find((g) => g.id === gameId),
    [gameId]
  );
  const definition = React.useMemo(() => getGameDefinition(gameId), [gameId]);

  const { nickname, avatarId, initialize } = usePlayerStore();

  // Estados de Configuração
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [activeLobbyMode, setActiveLobbyMode] = React.useState<"local_wifi" | "online" | null>(null);
  const [selectedMode, setSelectedMode] = React.useState<PlayMode>("local_pass");
  const [player2Name, setPlayer2Name] = React.useState("Jogador 2");
  const [player2Avatar, setPlayer2Avatar] = React.useState("panda");
  const [extraPlayers, setExtraPlayers] = React.useState<
    { name: string; avatarId: string }[]
  >([]);
  const [trioMode, setTrioMode] = React.useState<"simple" | "spicy">("simple");
  const [roomCode, setRoomCode] = React.useState("");
  const [inputJoinCode, setInputJoinCode] = React.useState("");
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [showRulesModal, setShowRulesModal] = React.useState(false);
  const [lobbyPlayers, setLobbyPlayers] = React.useState<PlayerInfo[]>([]);

  // Instâncias do Motor e Transporte
  const [sessionManager, setSessionManager] =
    React.useState<GameSessionManager<any, any> | null>(null);
  const [transport, setTransport] = React.useState<any>(null);
  const [sessionState, setSessionState] =
    React.useState<GameSessionState<any, any> | null>(null);
  const [showGameOverModal, setShowGameOverModal] = React.useState(false);

  // Controla o modal de fim de jogo com suporte ao delay da regra especial do Nhac Nhac
  React.useEffect(() => {
    if (sessionState?.status === "completed") {
      if (game?.id === "nhac-nhac" && sessionState.gameState?.revealedOpponentWin) {
        // Pausa de 1.8 segundos para visualização clara das 3 peças alinhadas
        const timer = setTimeout(() => {
          setShowGameOverModal(true);
        }, 1800);
        return () => clearTimeout(timer);
      } else {
        setShowGameOverModal(true);
      }
    } else {
      setShowGameOverModal(false);
    }
  }, [sessionState?.status, sessionState?.gameState, game?.id]);

  React.useEffect(() => {
    initialize();
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setRoomCode(code);
  }, [initialize]);

  // Inicializa uma nova partida local
  const startNewLocalMatch = React.useCallback(
    (playerList?: { name: string; avatarId: string }[]) => {
      if (!definition) return;

      const sourceList = playerList || [
        { name: nickname || "Jogador 1", avatarId: avatarId || "fox" },
        { name: player2Name || "Jogador 2", avatarId: player2Avatar || "panda" },
        ...extraPlayers,
      ];

      const players: PlayerInfo[] = sourceList.map((p, idx) => ({
        id: `p${idx + 1}`,
        nickname: p.name || `Jogador ${idx + 1}`,
        avatarId: p.avatarId || "fox",
        seatOrder: idx,
      }));

      const options =
        gameId === "trio"
          ? { mode: trioMode }
          : undefined;

      const manager = new GameSessionManager(definition, players, undefined, options);
      const localTransport = new LocalTransport(manager);
      localTransport.connect();

      localTransport.onStateUpdate((state) => {
        setSessionState(state);
      });

      setSessionManager(manager);
      setTransport(localTransport);
      setIsPlaying(true);
    },
    [definition, nickname, avatarId, player2Name, player2Avatar, extraPlayers, gameId, trioMode]
  );

  const handleStartGame = () => {
    if (selectedMode === "local_pass") {
      startNewLocalMatch();
    } else if (selectedMode === "local_wifi") {
      const hostPlayer: PlayerInfo = {
        id: "p1-host",
        nickname: nickname || "Anfitrião Wi-Fi",
        avatarId: avatarId || "fox",
        seatOrder: 0,
        isHost: true,
      };
      const guestPlayer: PlayerInfo = {
        id: "p2-peer",
        nickname: "Jogador Wi-Fi",
        avatarId: "panda",
        seatOrder: 1,
      };
      setLobbyPlayers([hostPlayer, guestPlayer]);
      setActiveLobbyMode("local_wifi");
    } else if (selectedMode === "online") {
      const hostPlayer: PlayerInfo = {
        id: "p1-online-host",
        nickname: nickname || "Anfitrião Online",
        avatarId: avatarId || "fox",
        seatOrder: 0,
        isHost: true,
      };
      const guestPlayer: PlayerInfo = {
        id: "p2-online-guest",
        nickname: "Amigo Conectado",
        avatarId: "owl",
        seatOrder: 1,
      };
      setLobbyPlayers([hostPlayer, guestPlayer]);
      setActiveLobbyMode("online");
    }
  };

  const handleStartLobbyMatch = () => {
    if (!definition) return;
    const manager = new GameSessionManager(definition, lobbyPlayers);

    if (activeLobbyMode === "online") {
      const onlineTransport = new RealtimeTransport({
        roomId: roomCode,
        playerId: lobbyPlayers[0].id,
        isHost: true,
      });
      onlineTransport.connect();
      onlineTransport.onStateUpdate((state) => {
        setSessionState(state);
      });
      onlineTransport.broadcastState(manager.getState());

      setSessionManager(manager);
      setTransport(onlineTransport);
    } else {
      const localTransport = new LocalTransport(manager);
      localTransport.connect();
      localTransport.onStateUpdate((state) => {
        setSessionState(state);
      });

      setSessionManager(manager);
      setTransport(localTransport);
    }

    setActiveLobbyMode(null);
    setIsPlaying(true);
  };

  const handleJoinExistingRoom = () => {
    if (!inputJoinCode.trim()) return;
    router.push(`/room/${inputJoinCode.trim().toUpperCase()}?game=${gameId}`);
  };

  // Lances específicos de cada jogo
  const handleConnect4Drop = async (col: number) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "DROP_TOKEN",
      column: col,
    });
  };

  const handleUTTTMove = async (boardIndex: number, cellIndex: number) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "MAKE_MOVE",
      boardIndex,
      cellIndex,
    });
  };

  const handleNhacMakeMove = async (action: {
    source: "reserve" | "board";
    toIndex: number;
    pieceId?: string;
    fromIndex?: number;
  }) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "MAKE_MOVE",
      source: action.source,
      toIndex: action.toIndex,
      pieceId: action.pieceId,
      fromIndex: action.fromIndex,
    });
  };

  const handleTreasureReveal = async (cardId: string) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "REVEAL_CARD",
      cardId,
    });
  };

  const handleTreasureCollectAndPass = async () => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "COLLECT_AND_PASS",
    });
  };

  const handleTreasureDismissBust = async () => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "DISMISS_BUST",
    });
  };

  const handleTrioRevealCenter = async (cardId: string) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "REVEAL_CENTER",
      cardId,
    });
  };

  const handleTrioRevealHandExtreme = async (
    targetPlayerId: string,
    extreme: "min" | "max"
  ) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "REVEAL_HAND_EXTREME",
      targetPlayerId,
      extreme,
    });
  };

  const handleTrioDismissMismatch = async () => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "DISMISS_MISMATCH",
    });
  };

  const handleRummikubDraw = async () => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "DRAW_FROM_RESERVE",
    });
  };

  const handleRummikubTake = async (pieceId: string, groupId: string) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "TAKE_FROM_TABLE",
      pieceId,
      groupId,
    });
  };

  const handleRummikubPlay = async (pieceIds: string[], tablePosition?: { groupId: string; index: number }) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    const action: RummikubPlayAction = {
      type: "PLAY_PIECES",
      pieceIds,
    };
    if (tablePosition) {
      action.tablePosition = tablePosition;
    }
    await transport.sendAction(action);
  };

  const handleRummikubPass = async () => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "PASS_TURN",
    });
  };

  const handleRummikubSplit = async (groupId: string, splitIndex: number) => {
    if (!transport || !sessionState || sessionState.status !== "active") return;
    await transport.sendAction({
      type: "SPLIT_TABLE",
      groupId,
      splitIndex,
    });
  };

  type RummikubPlayAction = {
    type: "PLAY_PIECES";
    pieceIds: string[];
    tablePosition?: { groupId: string; index: number };
  };

  const handleRestart = () => {
    if (!sessionState) return;
    const playerList = sessionState.players.map((p) => ({
      name: p.nickname,
      avatarId: p.avatarId,
    }));
    startNewLocalMatch(playerList);
  };

  if (!game) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Jogo não encontrado</h2>
        <Link
          href="/"
          className="btn-tactile inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-coral text-white font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar à Biblioteca
        </Link>
      </div>
    );
  }

  // ARENA DE JOGO ATIVA
  if (isPlaying && sessionState) {
    const isGameOver = sessionState.status === "completed";

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <TurnHeader
          gameName={game.name}
          players={sessionState.players}
          currentTurnPlayerId={sessionState.currentTurnPlayerId}
          turnNumber={sessionState.turnNumber}
          onRestart={handleRestart}
          onOpenRules={() => setShowRulesModal(true)}
        />

        {/* Renderização Dinâmica do Tabuleiro do Jogo Ativo */}
        <div className="py-2">
          {game.id === "connect-4" && (
            <Connect4Board
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onDropToken={handleConnect4Drop}
            />
          )}

          {game.id === "ultimate-tic-tac-toe" && (
            <UltimateTicTacToeBoard
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onMakeMove={handleUTTTMove}
            />
          )}

          {game.id === "nhac-nhac" && (
            <NhacNhacBoard
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onMakeMove={handleNhacMakeMove}
            />
          )}

          {game.id === "tesouro-do-dragao" && (
            <TesouroDoDragaoBoard
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onRevealCard={handleTreasureReveal}
              onCollectAndPass={handleTreasureCollectAndPass}
              onDismissBust={handleTreasureDismissBust}
            />
          )}

          {game.id === "trio" && (
            <TrioBoard
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onRevealCenter={handleTrioRevealCenter}
              onRevealHandExtreme={handleTrioRevealHandExtreme}
              onDismissMismatch={handleTrioDismissMismatch}
            />
          )}

          {game.id === "rummikub" && (
            <RummikubBoard
              gameState={sessionState.gameState}
              players={sessionState.players}
              currentTurnPlayerId={sessionState.currentTurnPlayerId}
              isGameOver={isGameOver}
              onDrawFromReserve={handleRummikubDraw}
              onTakeFromTable={handleRummikubTake}
              onPlayPieces={handleRummikubPlay}
              onPassTurn={handleRummikubPass}
              onSplitTable={handleRummikubSplit}
            />
          )}
        </div>

        {/* Modal de Vitória / Empate (com suporte ao delay para observação no Nhac Nhac) */}
        {showGameOverModal && sessionState && (
          <GameOverModal
            gameOver={{
              isOver: true,
              winnerId: sessionState.winnerId,
              reason: sessionState.gameState?.revealedOpponentWin
                ? "Vitória do adversário! Uma linha de 3 peças dele foi revelada ao levantar a peça."
                : game.id === "tesouro-do-dragao"
                ? sessionState.winnerId === null
                  ? "Vitória compartilhada por empate na quantidade de tesouros!"
                  : "Parabéns! Conquistou o maior número de tesouros da caverna!"
                : sessionState.winnerId === null
                ? "Empate na partida!"
                : "Condição de vitória atingida!",
            }}
            players={sessionState.players}
            onPlayAgain={handleRestart}
          />
        )}

        {/* Modal de Regras Dinâmico */}
        {showRulesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-brand-coral font-bold text-lg">
                  <BookOpen className="w-5 h-5" />
                  Regras: {game.name}
                </div>
                <button
                  onClick={() => setShowRulesModal(false)}
                  className="p-1 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-sm text-neutral-600 dark:text-neutral-300 space-y-2.5 leading-relaxed">
                {game.id === "connect-4" && (
                  <>
                    <p>
                      <strong>Objetivo:</strong> Ser o primeiro a conectar 4 fichas da sua cor em sequência.
                    </p>
                    <p>
                      <strong>Como Jogar:</strong> Escolha uma das 7 colunas. A gravidade faz com que a ficha caia no espaço mais baixo disponível.
                    </p>
                    <p>
                      <strong>Alinhamento:</strong> Pode ser na horizontal, vertical ou diagonal.
                    </p>
                  </>
                )}

                {game.id === "ultimate-tic-tac-toe" && (
                  <>
                    <p>
                      <strong>Objetivo:</strong> Conquistar 3 minitabuleiros em linha no tabuleiro maior.
                    </p>
                    <p>
                      <strong>Mecânica de Direcionamento:</strong> A casa onde você joga determina em qual dos 9 minitabuleiros o seu adversário é obrigado a jogar!
                    </p>
                    <p>
                      <strong>Escolha Livre (Free Move):</strong> Se você for direcionado para um minitabuleiro que já foi conquistado ou empatado, você pode jogar em qualquer minitabuleiro aberto!
                    </p>
                  </>
                )}

                {game.id === "nhac-nhac" && (
                  <>
                    <p>
                      <strong>Objetivo:</strong> Alinhar 3 peças visíveis da sua cor no tabuleiro 3x3.
                    </p>
                    <p>
                      <strong>Devorar Peças:</strong> Peças maiores podem cobrir peças menores (Grande &gt; Média &gt; Pequena).
                    </p>
                    <p>
                      <strong>Regra Crítica:</strong> Se você mover uma peça e revelar 3 peças alinhadas do adversário que estavam cobertas, você perde imediatamente!
                    </p>
                  </>
                )}

                {game.id === "tesouro-do-dragao" && (
                  <>
                    <p>
                      <strong>Objetivo:</strong> Coletar a maior quantidade de cartas de tesouros da caverna.
                    </p>
                    <p>
                      <strong>Como Jogar:</strong> Em seu turno, vire cartas da grade uma a uma. Todas as cartas reveladas no turno devem ser do <strong>mesmo item</strong>. Se virar um item diferente (ex: Bola e depois Carro), sua jogada <strong>encerra imediatamente</strong> e as cartas voltam para baixo!
                    </p>
                    <p>
                      <strong>Tamanhos dos Conjuntos:</strong>
                      <br />• <strong>Anel:</strong> apenas <strong>1 carta</strong> já forma conjunto!
                      <br />• <strong>Bolas, Carros e Bonecas:</strong> conjuntos de <strong>2 cartas</strong>.
                      <br />• <strong>Candelabros:</strong> conjuntos de <strong>3 cartas</strong>.
                      <br />• <strong>Baús:</strong> conjuntos de <strong>4 cartas</strong>.
                    </p>
                    <p>
                      <strong>Cadeia de Dragões:</strong> Se o Dragão for a 1ª carta revelada no turno, você pode continuar virando apenas dragões e parar quando quiser para recolher todos eles. Se virar qualquer outro item, perde o turno!
                    </p>
                    <p>
                      <strong>Aranha (Perigo Extremo!):</strong> Sai imediatamente do jogo. O jogador que a encontrou perde todos os pontos acumulados e todas as cartas que ele havia recolhido voltam para a caverna!
                    </p>
                    <p>
                      <strong>Fim de Jogo:</strong> Quando restarem apenas as aranhas na mesa, a partida encerra imediatamente e os pontos são somados! Em caso de empate, a vitória é compartilhada!
                    </p>
                  </>
                )}

                {game.id === "trio" && (
                  <>
                    <p>
                      <strong>Objetivo:</strong> Formar trios de 3 cartas com o mesmo número.
                    </p>
                    <p>
                      <strong>Regra de Coincidência:</strong> Todas as cartas reveladas no turno precisam ter o <strong>mesmo número</strong>. Se você virar um 2 e depois um 4, a jogada <strong>encerra imediatamente</strong>!
                    </p>
                    <p>
                      <strong>Ações:</strong> Virar uma carta do centro, ou pedir a <strong>menor</strong> ou a <strong>maior</strong> carta da mão de qualquer jogador.
                    </p>
                    <p>
                      <strong>Modo Simples:</strong> Vence com 3 trios quaisquer ou com o trio do número 7.
                    </p>
                    <p>
                      <strong>Modo Picante:</strong> Vence com 2 trios conectados (ex: 2↔5) ou com o trio do número 7.
                    </p>
                    <p>
                      <strong>Privacidade:</strong> No mesmo aparelho, a Cortina de Privacidade protege a mão secreta de cada jogador.
                    </p>
                  </>
                )}
              </div>

              <button
                onClick={() => setShowRulesModal(false)}
                className="btn-tactile w-full py-3 rounded-2xl bg-brand-coral text-white font-bold text-sm border-2 border-orange-700"
              >
                Entendi, vamos jogar!
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // SALA DE ESPERA / LOBBY (WI-FI OU ONLINE)
  if (activeLobbyMode) {
    return (
      <div className="py-8">
        <RoomLobby
          game={game}
          roomCode={roomCode}
          players={lobbyPlayers}
          isHost={true}
          mode={activeLobbyMode}
          onStartGame={handleStartLobbyMatch}
        />
      </div>
    );
  }

  // TELA DE SETUP E CONFIGURAÇÃO DA PARTIDA
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Botão Voltar */}
      <Link
        href="/"
        className="btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:border-brand-coral transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar à Biblioteca
      </Link>

      {/* Cabeçalho do Jogo */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E]">
        <div
          className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${game.accentGradient} flex items-center justify-center text-4xl shadow-md border-2 border-white/20 shrink-0`}
        >
          {game.iconEmoji}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917] dark:text-[#F8FAFC]">
              {game.name}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              Pronto para Jogar
            </span>
          </div>
          <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
            {game.description}
          </p>
        </div>
      </div>

      {/* 1. Escolha da Modalidade */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-[#1C1917] dark:text-[#F8FAFC] tracking-tight">
          1. Escolha como quer jogar:
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setSelectedMode("local_pass")}
            className={`btn-tactile p-5 rounded-3xl border-2 text-left transition-all ${
              selectedMode === "local_pass"
                ? "border-brand-coral bg-orange-50/50 dark:bg-orange-950/20 ring-2 ring-brand-coral/20"
                : "border-[#E6E1D6] dark:border-[#292E3E] bg-white dark:bg-[#1A1D27]"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-brand-coral flex items-center justify-center mb-3">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC]">
              Mesmo Aparelho
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Todos jogam no mesmo dispositivo, alternando as vezes.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("local_wifi")}
            className={`btn-tactile p-5 rounded-3xl border-2 text-left transition-all ${
              selectedMode === "local_wifi"
                ? "border-brand-indigo bg-blue-50/50 dark:bg-blue-950/20 ring-2 ring-brand-indigo/20"
                : "border-[#E6E1D6] dark:border-[#292E3E] bg-white dark:bg-[#1A1D27]"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-brand-indigo flex items-center justify-center mb-3">
              <Wifi className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC]">
              Rede Wi-Fi Local
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Cada um no seu celular conectado à mesma rede Wi-Fi.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("online")}
            className={`btn-tactile p-5 rounded-3xl border-2 text-left transition-all ${
              selectedMode === "online"
                ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/20 ring-2 ring-purple-600/20"
                : "border-[#E6E1D6] dark:border-[#292E3E] bg-white dark:bg-[#1A1D27]"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center mb-3">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC]">
              Online na Internet
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Crie uma sala privada para jogar com amigos à distância.
            </p>
          </button>
        </div>
      </div>

      {/* 2. Configuração de Participantes ou Entrada em Sala */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] space-y-6">
        <h2 className="text-lg font-black text-[#1C1917] dark:text-[#F8FAFC] tracking-tight">
          2. Participantes da Partida:
        </h2>

        {/* Selector for TRIO Mode */}
        {game.id === "trio" && (
          <div className="p-4 rounded-2xl bg-violet-50/50 dark:bg-violet-950/20 border-2 border-violet-300 dark:border-violet-800 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Escolha o modo de jogo TRIO:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTrioMode("simple")}
                className={`btn-tactile py-3 px-4 rounded-xl border-2 text-left transition-all ${
                  trioMode === "simple"
                    ? "bg-violet-600 text-white border-violet-800 ring-2 ring-violet-500/30"
                    : "bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700"
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-black text-sm">🎮 Modo Simples</span>
                  <span className="text-[11px] opacity-80">
                    3 trios quaisquer ou trio do número 7
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTrioMode("spicy")}
                className={`btn-tactile py-3 px-4 rounded-xl border-2 text-left transition-all ${
                  trioMode === "spicy"
                    ? "bg-orange-600 text-white border-orange-800 ring-2 ring-orange-500/30"
                    : "bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700"
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-black text-sm flex items-center gap-1.5">
                    🌶️ Modo Picante
                    <span className="text-[9px] bg-orange-200 text-orange-800 px-1.5 py-0.5 rounded-full font-bold">
                      TOP
                    </span>
                  </span>
                  <span className="text-[11px] opacity-80">
                    2 trios conectados (ex: 2↔5) ou trio do 7
                  </span>
                </div>
              </button>
            </div>
            <p className="text-xs text-center text-violet-600 dark:text-violet-400 font-semibold">
              {trioMode === "simple"
                ? "✅ Acessível para iniciantes e famílias."
                : "🔥 Mais tático! Combine trios conectados estrategicamente!"}
            </p>
          </div>
        )}

        {selectedMode === "local_pass" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Jogador 1 (Você) */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
              <span className="text-xs font-bold text-brand-coral uppercase tracking-wider block mb-2">
                Jogador 1 (Você)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {AVATARS.find((a) => a.id === avatarId)?.emoji || "🦊"}
                </span>
                <div>
                  <span className="font-bold text-sm text-[#1C1917] dark:text-[#F8FAFC] block">
                    {nickname || "Jogador 1"}
                  </span>
                  <span className="text-xs text-neutral-400">
                    Começa jogando
                  </span>
                </div>
              </div>
            </div>

            {/* Jogador 2 */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-2">
                Jogador 2 (Adversário)
              </span>
              <div className="flex items-center gap-3">
                <select
                  value={player2Avatar}
                  onChange={(e) => setPlayer2Avatar(e.target.value)}
                  className="text-2xl bg-white dark:bg-neutral-700 p-1.5 rounded-xl border border-neutral-300 dark:border-neutral-600"
                >
                  {AVATARS.map((av) => (
                    <option key={av.id} value={av.id}>
                      {av.emoji}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder="Nome do Jogador 2"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-sm font-semibold"
                />
              </div>
            </div>

            {/* Jogadores Adicionais (3 a 6) */}
            {extraPlayers.map((extra, idx) => (
              <div
                key={`extra-${idx}`}
                className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 relative"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                    Jogador {idx + 3}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setExtraPlayers(extraPlayers.filter((_, i) => i !== idx));
                    }}
                    className="p-1 rounded-lg text-neutral-400 hover:text-red-500 transition-colors"
                    title="Remover Jogador"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={extra.avatarId}
                    onChange={(e) => {
                      const updated = [...extraPlayers];
                      updated[idx].avatarId = e.target.value;
                      setExtraPlayers(updated);
                    }}
                    className="text-2xl bg-white dark:bg-neutral-700 p-1.5 rounded-xl border border-neutral-300 dark:border-neutral-600"
                  >
                    {AVATARS.map((av) => (
                      <option key={av.id} value={av.id}>
                        {av.emoji}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={extra.name}
                    onChange={(e) => {
                      const updated = [...extraPlayers];
                      updated[idx].name = e.target.value;
                      setExtraPlayers(updated);
                    }}
                    placeholder={`Nome do Jogador ${idx + 3}`}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-sm font-semibold"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Botão de Adicionar Mais Jogadores (quando o jogo suporta 3 ou mais) */}
        {selectedMode === "local_pass" && (game?.maxPlayers || 2) > 2 && (
          <div className="pt-2">
            {extraPlayers.length + 2 < (game?.maxPlayers || 2) && (
              <button
                type="button"
                onClick={() => {
                  const defaultAvatars = ["owl", "lion", "dragon", "robot"];
                  const nextAvatar = defaultAvatars[extraPlayers.length % defaultAvatars.length];
                  setExtraPlayers([
                    ...extraPlayers,
                    {
                      name: `Jogador ${extraPlayers.length + 3}`,
                      avatarId: nextAvatar,
                    },
                  ]);
                }}
                className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-neutral-800 border-2 border-dashed border-neutral-300 dark:border-neutral-700 text-xs font-bold text-brand-coral hover:border-brand-coral transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Adicionar Mais um Participante (Até {game?.maxPlayers} pessoas)
              </button>
            )}
          </div>
        )}

        {(selectedMode === "local_wifi" || selectedMode === "online") && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Opção Criar Nova Sala */}
            <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 space-y-3">
              <span className="text-xs font-bold text-brand-coral uppercase tracking-wider block">
                Criar Nova Sala
              </span>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Seu código de sala exclusivo para compartilhar:
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-center font-mono font-black text-xl tracking-widest text-[#1C1917] dark:text-[#F8FAFC]">
                  {roomCode}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(roomCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="btn-tactile p-3 rounded-xl bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100"
                  title="Copiar Código"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Opção Entrar em Sala Existente */}
            <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 space-y-3">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block">
                Já tem um código?
              </span>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Digite o código de 6 dígitos que seu amigo enviou:
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Ex: AB34X9"
                  value={inputJoinCode}
                  onChange={(e) => setInputJoinCode(e.target.value.toUpperCase())}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-center font-mono font-bold text-base uppercase text-[#1C1917] dark:text-[#F8FAFC]"
                />
                <button
                  type="button"
                  onClick={handleJoinExistingRoom}
                  disabled={inputJoinCode.trim().length < 4}
                  className="btn-tactile px-4 py-2.5 rounded-xl bg-brand-indigo disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" /> Entrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Botão de Começar Partida / Abrir Sala */}
        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={handleStartGame}
            className="btn-tactile w-full sm:w-auto px-8 py-4 rounded-2xl bg-brand-coral text-white font-black text-base flex items-center justify-center gap-3 border-2 border-orange-700 hover:brightness-105 shadow-lg"
          >
            <Play className="w-5 h-5 fill-current" />
            {selectedMode === "local_pass" ? "Começar Partida" : "Criar Sala & Aguardar Amigos"}
          </button>
        </div>
      </div>
    </div>
  );
}
