import { describe, it, expect } from "vitest";
import { RummikubDefinition } from "../../src/core/games/rummikub/definition";
import {
  createRummikubDeck,
  shufflePieces,
  createInitialRummikubState,
  getPieceValue,
  calculatePiecesScore,
  isGroupValid,
  canFormSequence,
  canFormGroup,
  validatePlay,
  drawFromReserve,
} from "../../src/core/games/rummikub/rules";

describe("Rummikub — Regras e Mecânica", () => {
  const definition = new RummikubDefinition();
  const players = [
    { id: "p1", nickname: "Alice", avatarId: "fox", seatOrder: 0 },
    { id: "p2", nickname: "Bob", avatarId: "panda", seatOrder: 1 },
    { id: "p3", nickname: "Carol", avatarId: "owl", seatOrder: 2 },
    { id: "p4", nickname: "Diana", avatarId: "lion", seatOrder: 3 },
  ];

  it("deve criar 106 peças (4 cores × 13 números × 2 cópias + 2 curingas)", () => {
    const deck = createRummikubDeck();
    expect(deck.length).toBe(106);

    const colors: Record<string, number> = {};
    let jokers = 0;

    deck.forEach((p) => {
      colors[p.color] = (colors[p.color] || 0) + 1;
      if (p.color === "joker") jokers++;
    });

    expect(jokers).toBe(2);
    ["blue", "red", "yellow", "black"].forEach((c) => {
      expect(colors[c]).toBe(26); // 13 números × 2 cópias
    });
  });

  it("deve distribuir 14 peças para cada jogador", () => {
    const state = definition.init(players);
    expect(state.reserveCount).toBe(106 - 14 * 4); // 106 - 56 = 50

    players.forEach((p) => {
      expect(state.racks[p.id].length).toBe(14);
    });
  });

  it("deve calcular valor correto das peças", () => {
    const deck = createRummikubDeck();
    const normalPiece = deck.find((p) => p.color === "blue" && p.number === 5)!;
    const joker = deck.find((p) => p.color === "joker")!;

    expect(getPieceValue(normalPiece)).toBe(5);
    expect(getPieceValue(joker)).toBe(20);
  });

  it("deve validar grupos válidos (mesmo número, cores diferentes)", () => {
    const deck = createRummikubDeck();
    const blue5 = deck.find((p) => p.color === "blue" && p.number === 5)!;
    const red5 = deck.find((p) => p.color === "red" && p.number === 5)!;
    const yellow5 = deck.find((p) => p.color === "yellow" && p.number === 5)!;
    const joker = deck.find((p) => p.color === "joker")!;

    // Grupo válido: 3 cores diferentes
    expect(isGroupValid([blue5.id, red5.id, yellow5.id], deck as any)).toBe(true);

    // Grupo inválido: mesma cor
    const blue5_copy = deck.find((p) => p.color === "blue" && p.number === 5 && p.id !== blue5.id)!;
    expect(isGroupValid([blue5.id, blue5_copy.id, red5.id], deck as any)).toBe(false);

    // Grupo com joker válido
    expect(isGroupValid([blue5.id, red5.id, joker.id], deck as any)).toBe(true);
  });

  it("deve validar sequências válidas (números consecutivos, mesma cor)", () => {
    const deck = createRummikubDeck();
    const blue5 = deck.find((p) => p.color === "blue" && p.number === 5)!;
    const blue6 = deck.find((p) => p.color === "blue" && p.number === 6)!;
    const blue7 = deck.find((p) => p.color === "blue" && p.number === 7)!;
    const joker = deck.find((p) => p.color === "joker")!;

    // Sequência válida
    expect(canFormSequence([blue5.id, blue6.id, blue7.id], deck as any).valid).toBe(true);

    // Sequência com joker
    const blue4 = deck.find((p) => p.color === "blue" && p.number === 4)!;
    expect(canFormSequence([blue4.id, joker.id, blue6.id], deck as any).valid).toBe(true);

    // Inválida: cores diferentes
    const red5 = deck.find((p) => p.color === "red" && p.number === 5)!;
    expect(canFormSequence([blue5.id, red5.id, blue7.id], deck as any).valid).toBe(false);

    // Inválida: números não consecutivos
    const blue8 = deck.find((p) => p.color === "blue" && p.number === 8)!;
    expect(canFormSequence([blue5.id, blue6.id, blue8.id], deck as any).valid).toBe(false);
  });

  it("deve validar abertura de 30 pontos", () => {
    const state = definition.init(players);
    const p1Rack = state.racks["p1"];

    // Calcular pontuação do rack
    const score = calculatePiecesScore(p1Rack, state.pieces);
    expect(score).toBeGreaterThanOrEqual(30);
  });

  it("deve impedir abertura com menos de 30 pontos", () => {
    let state = definition.init(players);

    // Simular: jogador com menos de 30 pontos tentando abrir
    const lowScorePieces = state.racks["p1"].slice(0, 5); // 5 peças
    const validation = validatePlay(state, lowScorePieces, "p1");

    expect(validation.valid).toBe(false);
    expect(validation.reason).toContain("30");
  });

  it("deve permitir compra da reserva", () => {
    let state = definition.init(players);
    const initialReserve = state.reserveCount;

    state = drawFromReserve(state, "p1");

    expect(state.reserveCount).toBe(initialReserve - 1);
    expect(state.racks["p1"].length).toBe(15);
  });
});