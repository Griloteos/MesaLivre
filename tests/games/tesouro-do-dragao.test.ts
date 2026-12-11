import { describe, it, expect } from "vitest";
import { TesouroDoDragaoDefinition } from "../../src/core/games/tesouro-do-dragao/definition";
import {
  createDeck,
  checkGameEndCondition,
  calculateWinners,
  revealCard,
  dismissBust,
  getCollectableCardIds,
  ITEM_SET_REQUIREMENTS,
} from "../../src/core/games/tesouro-do-dragao/rules";
import { TreasureCard } from "../../src/core/games/tesouro-do-dragao/types";

describe("Tesouro do Dragão — Regras Finais Confirmadas", () => {
  const definition = new TesouroDoDragaoDefinition();
  const players = [
    { id: "p1", nickname: "Jogador 1", avatarId: "fox", seatOrder: 0 },
    { id: "p2", nickname: "Jogador 2", avatarId: "panda", seatOrder: 1 },
  ];

  it("deve criar o baralho canônico exato de 48 cartas", () => {
    const deck = createDeck();
    expect(deck.length).toBe(48);

    const counts: Record<string, number> = {};
    deck.forEach((c) => {
      counts[c.type] = (counts[c.type] || 0) + 1;
    });

    expect(counts["dragon"]).toBe(11);
    expect(counts["chest"]).toBe(8);
    expect(counts["ring"]).toBe(8);
    expect(counts["candelabrum"]).toBe(6);
    expect(counts["ball"]).toBe(4);
    expect(counts["car"]).toBe(4);
    expect(counts["doll"]).toBe(4);
    expect(counts["spider"]).toBe(3);
  });

  it("REGRA CONFIRMADA: Anel precisa de apenas 1 carta para formar conjunto", () => {
    expect(ITEM_SET_REQUIREMENTS["ring"]).toBe(1);

    const state = definition.init(players);
    const ringCard = state.cards.find((c) => c.type === "ring")!;

    // Vira 1 único anel
    const curState = revealCard(state, ringCard.id, "p1");
    const collectable = getCollectableCardIds(curState);

    expect(collectable.length).toBe(1);
    expect(collectable[0]).toBe(ringCard.id);
  });

  it("REGRA CONFIRMADA: Mismatch imediato se virar tipos diferentes (ex: Bola -> Carro)", () => {
    const state = definition.init(players);
    const ballCard = state.cards.find((c) => c.type === "ball")!;
    const carCard = state.cards.find((c) => c.type === "car")!;

    // 1ª carta: Bola
    let curState = revealCard(state, ballCard.id, "p1");
    expect(curState.turnStatus).toBe("normal");

    // 2ª carta: Carro (item diferente de Bola) -> ENCERRA IMEDIATAMENTE!
    curState = revealCard(curState, carCard.id, "p1");
    expect(curState.turnStatus).toBe("busted");
    expect(curState.bustReason).toBe("mismatch");
    expect(curState.mismatchInfo?.firstType).toBe("ball");
    expect(curState.mismatchInfo?.secondType).toBe("car");

    // Nenhuma carta pode ser coletada em mismatch
    const collectable = getCollectableCardIds(curState);
    expect(collectable.length).toBe(0);
  });

  it("REGRA CONFIRMADA: Ao tirar aranha, a aranha é revelada, e ao passar a vez sai do jogo, zera pontos e REEMBARALHA as cartas na mesa", () => {
    let state = definition.init(players);

    // Simula que p1 já havia coletado 2 cartas anteriormente
    const card1 = state.cards[0];
    const card2 = state.cards[1];
    card1.collectedBy = "p1";
    card2.collectedBy = "p1";
    state.collectedCards["p1"] = [card1.id, card2.id];

    expect(state.collectedCards["p1"].length).toBe(2);

    // Agora p1 encontra uma aranha!
    const spiderCard = state.cards.find((c) => c.type === "spider")!;
    const afterSpiderReveal = revealCard(state, spiderCard.id, "p1");

    // 1. Durante o susto de 2,5s, a aranha está revelada e o bust é registrado
    expect(afterSpiderReveal.turnStatus).toBe("busted");
    expect(afterSpiderReveal.bustReason).toBe("spider");
    expect(afterSpiderReveal.cardsLostToSpider).toBe(2);

    // 2. Ao passar a vez (dismissBust), a aranha é eliminada, os pontos zeram e as cartas voltam REEMBARALHADAS
    const afterDismiss = dismissBust(afterSpiderReveal);

    const spiderInGame = afterDismiss.cards.find((c) => c.id === spiderCard.id)!;
    expect(spiderInGame.collectedBy).toBe("spider_removed"); // Aranha eliminada
    expect(afterDismiss.collectedCards["p1"].length).toBe(0); // Pontos zerados

    // As cartas que eram de p1 voltam para o jogo
    expect(afterDismiss.cards.find((c) => c.id === card1.id)?.collectedBy).toBeNull();
    expect(afterDismiss.cards.find((c) => c.id === card2.id)?.collectedBy).toBeNull();
  });

  it("REGRA CONFIRMADA: O jogo encerra imediatamente quando restarem apenas aranhas na mesa", () => {
    // Cenário onde todas as cartas foram coletadas e restam apenas aranhas
    const cards: TreasureCard[] = [
      { id: "s1", type: "spider", gridIndex: 0, collectedBy: null },
      { id: "s2", type: "spider", gridIndex: 1, collectedBy: null },
      { id: "s3", type: "spider", gridIndex: 2, collectedBy: null },
      { id: "c1", type: "chest", gridIndex: 3, collectedBy: "p1" },
      { id: "c2", type: "chest", gridIndex: 4, collectedBy: "p2" },
    ];

    expect(checkGameEndCondition(cards)).toBe(true);
  });

  it("deve declarar empate compartilhado se houver empate no topo de pontuação", () => {
    const scores = {
      p1: ["1", "2", "3", "4"],
      p2: ["5", "6", "7", "8"],
      p3: ["9", "10"],
    };

    const winners = calculateWinners(scores);
    expect(winners.length).toBe(2);
    expect(winners).toContain("p1");
    expect(winners).toContain("p2");
  });
});
