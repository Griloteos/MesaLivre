import { RoomLobby } from "./room-lobby";
import { PlayerInfo } from "@/core/engine/types";
import { GameMetadata } from "@/core/games/catalog";

interface WifiLobbyProps {
  game: GameMetadata;
  roomCode: string;
  players: PlayerInfo[];
  isHost: boolean;
  onStartGame: () => void;
}

export function WifiLobby(props: WifiLobbyProps) {
  return <RoomLobby {...props} mode="local_wifi" />;
}
