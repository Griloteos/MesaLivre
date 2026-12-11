export type GameStatus = "available" | "in_development" | "pending_rules";

export interface GameMetadata {
  id: string;
  name: string;
  tagline: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  durationMin: number;
  age: string;
  difficulty: "Fácil" | "Médio" | "Estratégico";
  status: GameStatus;
  themeColor: string; // Cor de destaque do jogo
  accentGradient: string; // Gradiente do card
  iconEmoji: string;
  modalities: ("local_pass" | "local_wifi" | "online")[];
}

export const GAMES_CATALOG: GameMetadata[] = [
  {
    id: "connect-4",
    name: "Connect 4",
    tagline: "O clássico quatro em linha",
    description:
      "Alinhe quatro fichas da sua cor antes do adversário em um duelo tático de antecipação e bloqueio.",
    minPlayers: 2,
    maxPlayers: 2,
    durationMin: 10,
    age: "6+ anos",
    difficulty: "Fácil",
    status: "available",
    themeColor: "#2563EB",
    accentGradient: "from-blue-500 to-indigo-600",
    iconEmoji: "🔴",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "tesouro-do-dragao",
    name: "Tesouro do Dragão",
    tagline: "Aventura e memória na caverna",
    description:
      "Colete pedras preciosas e desvie do dragão guardião testando sua memória e audácia.",
    minPlayers: 2,
    maxPlayers: 6,
    durationMin: 20,
    age: "7+ anos",
    difficulty: "Fácil",
    status: "available",
    themeColor: "#DC2626",
    accentGradient: "from-red-500 to-amber-600",
    iconEmoji: "🐲",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "trio",
    name: "Trio",
    tagline: "Dedução rápida e memória afiada",
    description:
      "Encontre conjuntos de três cartas idênticas revelando os números menores ou maiores dos adversários.",
    minPlayers: 3,
    maxPlayers: 6,
    durationMin: 15,
    age: "8+ anos",
    difficulty: "Fácil",
    status: "in_development",
    themeColor: "#7C3AED",
    accentGradient: "from-purple-500 to-pink-600",
    iconEmoji: "🃏",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "ultimate-tic-tac-toe",
    name: "Ultimate Tic Tac Toe",
    tagline: "O jogo da velha em outra dimensão",
    description:
      "Um tabuleiro 3x3 composto por nove pequenos jogos da velha interligados estrategicamente.",
    minPlayers: 2,
    maxPlayers: 2,
    durationMin: 15,
    age: "8+ anos",
    difficulty: "Médio",
    status: "available",
    themeColor: "#059669",
    accentGradient: "from-emerald-500 to-teal-600",
    iconEmoji: "⚔️",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "rummikub",
    name: "Rummikub",
    tagline: "Crie sequências e grupos com pedras",
    description:
      "Livre-se de todas as suas pedras formando séries numéricas da mesma cor ou grupos de cores diferentes.",
    minPlayers: 2,
    maxPlayers: 4,
    durationMin: 30,
    age: "8+ anos",
    difficulty: "Médio",
    status: "in_development",
    themeColor: "#EA580C",
    accentGradient: "from-orange-500 to-amber-600",
    iconEmoji: "🎲",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "cowboys-espaco",
    name: "Cowboys Acelerados no Espaço",
    tagline: "Velocidade e duelos intergalácticos",
    description:
      "Pilote naves e dispute territórios cósmicos em um ritmo frenético de cartas e manobras.",
    minPlayers: 2,
    maxPlayers: 5,
    durationMin: 25,
    age: "10+ anos",
    difficulty: "Estratégico",
    status: "pending_rules",
    themeColor: "#4F46E5",
    accentGradient: "from-indigo-600 to-violet-700",
    iconEmoji: "🚀",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "entre-linhas",
    name: "Entre Linhas",
    tagline: "Associação de ideias e sintonia",
    description:
      "Descubra as conexões secretas entre palavras e pistas neste envolvente jogo em grupo.",
    minPlayers: 3,
    maxPlayers: 8,
    durationMin: 20,
    age: "10+ anos",
    difficulty: "Fácil",
    status: "pending_rules",
    themeColor: "#0284C7",
    accentGradient: "from-sky-500 to-cyan-600",
    iconEmoji: "✏️",
    modalities: ["local_pass", "local_wifi", "online"],
  },
  {
    id: "nhac-nhac",
    name: "Nhac Nhac",
    tagline: "Engula as peças menores para vencer",
    description:
      "Uma divertida releitura do jogo da velha onde peças maiores podem engolir as menores.",
    minPlayers: 2,
    maxPlayers: 2,
    durationMin: 15,
    age: "5+ anos",
    difficulty: "Fácil",
    status: "available",
    themeColor: "#D97706",
    accentGradient: "from-amber-500 to-yellow-600",
    iconEmoji: "🦖",
    modalities: ["local_pass", "local_wifi", "online"],
  },
];
