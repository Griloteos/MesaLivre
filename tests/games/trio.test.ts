import { describe, it, expect } from "vitest";
import { TrioDefinition } from "../../src/core/games/trio/definition";
import {
  createTrioDeck,
  checkTrioVictory,
  revealCenterCard,
  revealHandExtreme,
  dismissTrioMismatch,
  maskTrioState,
} from "../../src/core/games/trio/rules";
import { TrioCard } from "../../src/core/games/trio/types";

describe("TRIO (Kaya Miyano) — Regras e Mecânica Pura", () => {
  const definition = new TrioDefinition();

  const players2P = [
    { id: "p1", nickname: "Alice", avatarId: "fox", seatOrder: 0 },
    { id: "p2", nickname: "Bob", avatarId: "panda", seatOrder: 1 },
  ];

  const players3P = [
    { id: "p1", nickname: "Alice", avatarId: "fox", seatOrder: 0 },
    { id: "p2", nickname: "Bob", avatarId: "panda", seatOrder: 1 },
    { id: "p3", nickname: "Carol", avatarId: "owl", seatOrder: 2 },
  ];

  it("deve criar baralho de 30 cartas para 2 jogadores (11 e 12 removidas)", () => {
    const deck2P = createTrioDeck(true);
    expect(deck2P.length).toBe(30);
    expect(deck2P.every((c) => c.number >= 1 && c.number <= 10)).toBe(true);
  });

  it("deve criar baralho de 36 cartas para 3 a 6 jogadores (1 a 12)", () => {
    const deckMulti = createTrioDeck(false);
    expect(deckMulti.length).toBe(36);
    expect(deckMulti.some((c) => c.number === 11)).toBe(true);
    expect(deckMulti.some((c) => c.number === 12)).toBe(true);
  });

  it("deve distribuir 10 cartas na mão e 10 no centro para 2 jogadores com mãos ordenadas", () => {
    const state = definition.init(players2P);
    expect(state.centerCards.length).toBe(10);
    expect(state.hands["p1"].length).toBe(10);
    expect(state.hands["p2"].length).toBe(10);

    // Mãos devem estar estritamente em ordem crescente
    for (let i = 0; i < state.hands["p1"].length - 1; i++) {
      expect(state.hands["p1"][i].number).toBeLessThanOrEqual(
        state.hands["p1"][i + 1].number
      );
    }
  });

  it("deve permitir revelar a menor ou a maior carta de uma mão", () => {
    const state = definition.init(players2P);
    const p2Hand = state.hands["p2"];
    const lowestNum = p2Hand[0].number;
    const highestNum = p2Hand[p2Hand.length - 1].number;

    // Alice pede a MENOR carta de Bob
    const stateMin = revealHandExtreme(state, "p2", "min", "p1");
    expect(stateMin.revealedInTurn.length).toBe(1);
    expect(stateMin.revealedInTurn[0].number).toBe(lowestNum);
    expect(stateMin.hands["p2"].length).toBe(9); // 1 carta está na mesa
  });

  it("deve registrar falha (busted) se virar cartas com números diferentes", () => {
    let state = definition.init(players2P);

    // Mocka 2 cartas viradas: uma de número 3 e outra de número 5
    const cardA: TrioCard = { id: "a", number: 3, origin: "center" };
    const cardB: TrioCard = { id: "b", number: 5, origin: "center" };

    state.centerCards = [
      { ...cardA, faceUp: false, isCollected: false },
      { ...cardB, faceUp: false, isCollected: false },
    ];

    state = revealCenterCard(state, "a", "p1");
    expect(state.turnStatus).toBe("playing");

    state = revealCenterCard(state, "b", "p1");
    expect(state.turnStatus).toBe("busted");
    expect(state.bustedReason).toContain("Divergência");
  });

  it("deve restaurar cartas do centro e das mãos após mismatch", () => {
    let state = definition.init(players2P);

    const initialP2HandLength = state.hands["p2"].length;

    // Vira menor de p2 e depois uma carta diferente
    state = revealHandExtreme(state, "p2", "min", "p1");
    expect(state.hands["p2"].length).toBe(initialP2HandLength - 1);

    // Força o bust
    state.turnStatus = "busted";

    // Restaura o mismatch
    state = dismissTrioMismatch(state);
    expect(state.turnStatus).toBe("playing");
    expect(state.hands["p2"].length).toBe(initialP2HandLength); // Devolvida!
    expect(state.revealedInTurn.length).toBe(0);
  });

  it("deve conceder vitória imediata ao completar o Trio de número 7", () => {
    const victorySimple = checkTrioVictory([7], "simple");
    expect(victorySimple.hasWon).toBe(true);

    const victorySpicy = checkTrioVictory([7], "spicy");
    expect(victorySpicy.hasWon).toBe(true);
  });

  it("deve conceder vitória ao formar 3 trios quaisquer no Modo Simples", () => {
    const victory = checkTrioVictory([2, 5, 9], "simple");
    expect(victory.hasWon).toBe(true);

    const notYet = checkTrioVictory([2, 5], "simple");
    expect(notYet.hasWon).toBe(false);
  });

  it("deve conceder vitória ao formar 2 trios conectados no Modo Picante", () => {
    // 2 e 5 são conectados oficialmente no manual!
    const victory = checkTrioVictory([2, 5], "spicy");
    expect(victory.hasWon).toBe(true);

    // 2 e 3 NÃO são conectados
    const notConnected = checkTrioVictory([2, 3], "spicy");
    expect(notConnected.hasWon).toBe(false);
  });

  it("SEGURANÇA: State Masking não deve enviar as cartas dos adversários", () => {
    const state = definition.init(players2P);

    // Mascara o estado para o jogador 1 (Alice)
    const maskedForAlice = maskTrioState(state, "p1");

    // Alice deve ver suas cartas
    expect(maskedForAlice.hands["p1"].cards).toBeDefined();
    expect(maskedForAlice.hands["p1"].cards?.length).toBe(10);

    // Alice NÃO deve ter acesso às cartas de Bob (p2)
    expect(maskedForAlice.hands["p2"].cards).toBeUndefined();
    expect(maskedForAlice.hands["p2"].count).toBe(10);
  });
});
