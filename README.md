# 🎲 MesaLivre — Plataforma Digital de Jogos de Tabuleiro

> Uma plataforma web moderna, acessível e 100% no navegador para jogar jogos de tabuleiro, cartas e estratégia localmente ou online, sem necessidade de cadastro.

---

## 🎯 Visão Geral

O **MesaLivre** foi concebido para reunir pessoas de todas as idades (crianças, jovens, adultos e idosos) ao redor de jogos clássicos e modernos de tabuleiro. Tudo roda direto no navegador de celulares, tablets ou computadores, sem exigir downloads, contas ou cadastros complexos.

### ✨ Princípios Fundamentais
- **Zero Fricção:** Sem login, sem senhas. Identifique-se com um apelido e comece a jogar.
- **Três Modalidades de Partida:**
  1. *Dispositivo Compartilhado (Pass & Play):* Todos jogam no mesmo aparelho, inclusive offline.
  2. *Rede Local (Wi-Fi):* Cada um no seu smartphone/computador na mesma rede via WebRTC.
  3. *Online (Internet):* Crie uma sala, compartilhe o código e jogue à distância.
- **Design Tátil e Expressivo:** Interface lúdica, inspirada na sensação tátil de peças e cartas reais, com suporte nativo a **Modo Claro** e **Modo Escuro**.
- **Motor Modular:** Regras de jogos isoladas e puras, garantindo que novos jogos possam ser adicionados com facilidade e segurança.

---

## 🕹️ Catálogo Inicial de Jogos

| Jogo | Jogadores | Duração | Dificuldade | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Connect 4 (Quatro em Linha)** | 2 | 10 min | Fácil | 🟢 Disponível Inicial |
| **Tesouro do Dragão** | 2 a 4 | 20 min | Fácil/Médio | 🟡 Em Desenvolvimento |
| **Trio** | 3 a 6 | 15 min | Fácil | 🟡 Em Desenvolvimento |
| **Ultimate Tic Tac Toe** | 2 | 15 min | Médio | 🟡 Em Desenvolvimento |
| **Rummikub** | 2 a 4 | 30 min | Médio | 🟡 Em Desenvolvimento |
| **Cowboys Acelerados no Espaço**| 2 a 5 | 25 min | Médio | ⚪ Aguardando Regras |
| **Entre Linhas** | 3 a 8 | 20 min | Fácil | ⚪ Aguardando Regras |
| **Nhac Nhac** | 2 a 4 | 15 min | Fácil | ⚪ Aguardando Regras |

---

## 🛠️ Stack Tecnológica

- **Framework Web:** [Next.js 15](https://nextjs.org/) (App Router, React 19)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/) (Tipagem estrita em todo o core)
- **Estilização & Design System:** [Tailwind CSS](https://tailwindcss.com/) com shadcn/ui customizado
- **Tema:** Suporte completo a Modo Claro e Modo Escuro (`next-themes`)
- **Animações:** [Motion (Framer Motion)](https://motion.dev/) para física de peças e cartas
- **Gerenciamento de Estado:** [Zustand](https://github.com/pmndrs/zustand)
- **Validação de Regras:** [Zod](https://zod.dev/)
- **Backend & Realtime:** [Supabase](https://supabase.com/) (PostgreSQL + WebSockets)
- **Comunicação P2P:** WebRTC DataChannels para rede Wi-Fi local
- **Qualidade & Testes:** [Vitest](https://vitest.dev/) (testes de regras) e [Playwright](https://playwright.dev/) (E2E e visual)

---

## 📚 Documentação Técnica

- [Arquitetura do Sistema](docs/ARCHITECTURE.md)
- [Design System & Modo Claro/Escuro](docs/DESIGN_SYSTEM.md)
- [Banco de Dados & Persistência](docs/DATABASE.md)
- [Motor de Jogos (Game Engine)](docs/GAME_ENGINE.md)
- [Comunicação Multiplayer & Modos](docs/MULTIPLAYER.md)
- [Roadmap de Desenvolvimento](docs/ROADMAP.md)
- [Histórico de Mudanças (Changelog)](docs/CHANGELOG.md)

---

## 🚀 Como Executar

```bash
# 1. Instalar dependências
npm install

# 2. Executar em modo de desenvolvimento
npm run dev

# 3. Executar testes unitários do motor de jogos
npm test

# 4. Executar testes de interface e visual com Playwright
npm run test:e2e
```
