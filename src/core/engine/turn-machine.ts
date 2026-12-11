import { PlayerInfo } from "./types";

export type TurnDirection = "clockwise" | "counter_clockwise";

export class TurnMachine {
  private players: PlayerInfo[];
  private currentSeatIndex: number;
  private direction: TurnDirection;

  constructor(players: PlayerInfo[], initialSeatIndex: number = 0) {
    if (players.length === 0) {
      throw new Error("TurnMachine requer pelo menos 1 jogador.");
    }
    // Ordena os jogadores estritamente pelo assento (seatOrder)
    this.players = [...players].sort((a, b) => a.seatOrder - b.seatOrder);
    this.currentSeatIndex = initialSeatIndex % this.players.length;
    this.direction = "clockwise";
  }

  public getCurrentPlayer(): PlayerInfo {
    return this.players[this.currentSeatIndex];
  }

  public getCurrentPlayerId(): string {
    return this.players[this.currentSeatIndex].id;
  }

  public isPlayerTurn(playerId: string): boolean {
    return this.getCurrentPlayerId() === playerId;
  }

  /**
   * Avança para o próximo jogador da mesa.
   */
  public nextTurn(): PlayerInfo {
    const total = this.players.length;
    if (this.direction === "clockwise") {
      this.currentSeatIndex = (this.currentSeatIndex + 1) % total;
    } else {
      this.currentSeatIndex = (this.currentSeatIndex - 1 + total) % total;
    }
    return this.getCurrentPlayer();
  }

  /**
   * Inverte a direção dos turnos (horário <-> anti-horário).
   */
  public reverseDirection(): TurnDirection {
    this.direction =
      this.direction === "clockwise" ? "counter_clockwise" : "clockwise";
    return this.direction;
  }

  /**
   * Pula um ou mais jogadores na sequência de turnos.
   */
  public skip(count: number = 1): PlayerInfo {
    for (let i = 0; i < count; i++) {
      this.nextTurn();
    }
    return this.getCurrentPlayer();
  }

  /**
   * Força a passagem da vez para um jogador específico pelo ID.
   */
  public setTurnToPlayer(playerId: string): boolean {
    const targetIndex = this.players.findIndex((p) => p.id === playerId);
    if (targetIndex !== -1) {
      this.currentSeatIndex = targetIndex;
      return true;
    }
    return false;
  }

  public getPlayers(): PlayerInfo[] {
    return [...this.players];
  }

  public getDirection(): TurnDirection {
    return this.direction;
  }
}
