import { GameDefinition } from "../engine/types";
import { Connect4Definition } from "./connect-4/definition";
import { UltimateTicTacToeDefinition } from "./ultimate-tic-tac-toe/definition";
import { NhacNhacDefinition } from "./nhac-nhac/definition";
import { TesouroDoDragaoDefinition } from "./tesouro-do-dragao/definition";
import { TrioDefinition } from "./trio/definition";
import { RummikubDefinition } from "./rummikub/definition";

const GAME_DEFINITIONS: Record<string, GameDefinition<any, any>> = {
  "connect-4": Connect4Definition,
  "ultimate-tic-tac-toe": new UltimateTicTacToeDefinition(),
  "nhac-nhac": new NhacNhacDefinition(),
  "tesouro-do-dragao": new TesouroDoDragaoDefinition(),
  "trio": new TrioDefinition(),
  "rummikub": new RummikubDefinition(),
};

export function getGameDefinition(gameId: string): GameDefinition<any, any> | null {
  return GAME_DEFINITIONS[gameId] || null;
}
