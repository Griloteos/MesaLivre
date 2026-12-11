# 🗺️ Roadmap de Desenvolvimento — MesaLivre

## Fases do Projeto

### ✅ Etapa 1 — Planejamento e Arquitetura (Concluída)
- [x] Levantamento de requisitos e visão de produto.
- [x] Especificação da arquitetura desacoplada e modular.
- [x] Definição de stack (Next.js 15, Tailwind CSS, Motion, Zustand, Supabase).
- [x] Definição dos contratos do Game Engine.
- [x] Planejamento dos três modos de jogo (Local, Wi-Fi P2P, Online).
- [x] Planejamento do Design System com suporte nativo a Modo Claro e Modo Escuro.
- [x] Modelagem do banco de dados relacional.
- [x] Documentação técnica completa.

---

### ✅ Etapa 2 — Interface Principal & Design System (Concluída)
- [x] Configuração do projeto Next.js com Tailwind CSS e TypeScript.
- [x] Criação dos tokens de design e temas (Claro e Escuro) com persistência.
- [x] Construção do cabeçalho com identidade visual e alternador de tema.
- [x] Implementação do campo de apelido e persistência em `localStorage`.
- [x] Criação do catálogo e biblioteca inicial com filtros por quantidade de jogadores (2, até 4, 5+ e todos).
- [x] Cards táteis dos 8 jogos iniciais com metadados e badges de status.
- [x] Criação da tela de configuração e preparação da partida (`/play/[gameId]`).
- [x] Responsividade estruturada para mobile, tablet e desktop.

---

### ✅ Etapa 3 — Estrutura dos Jogos (Game Engine) (Concluída)
- [x] Implementação da interface e tipos `GameDefinition` em `src/core/engine/types.ts`.
- [x] Implementação da máquina de turnos (`TurnMachine`) com controle de assentos e direção.
- [x] Implementação do gerenciador de sessões e ciclo de vida (`GameSessionManager`).
- [x] Implementação do sistema de mascaramento de estado seguro (*State Masking*).
- [x] Criação do contrato universal `GameTransport` e implementação do `LocalTransport`.
- [x] Criação de suíte de testes unitários no Vitest (`tests/engine/game-engine.test.ts`).

---

### ✅ Etapa 4 — Modo Local Compartilhado (Pass & Play) (Concluída)
- [x] Implementação completa do jogo Connect 4 com regras de gravidade e verificação de vitória.
- [x] Suíte de testes unitários dedicada para as regras do jogo (`tests/games/connect-4.test.ts`).
- [x] Implementação da arena de jogo interativa com `TurnHeader` e `Connect4Board`.
- [x] Alternância visual de turnos com anel de luz pulsante na cor do jogador ativo.
- [x] Implementação do componente `PrivacyShield` (Cortina de Privacidade) para jogos com dados secretos.
- [x] Modal de vitória comemorativo `GameOverModal` com suporte a empate e revanche imediata.
- [x] Modal de regras e ajuda integrado ao jogo.

---

### ✅ Etapa 5 — Modo Local em Rede Wi-Fi (Concluída)
- [x] Implementação de `P2PTransport` com WebRTC DataChannels em `src/core/transports/p2p-transport.ts`.
- [x] Protocolo de sinalização e mensagens P2P (`INIT`, `SYNC_STATE`, `DISPATCH_ACTION`, `HEARTBEAT`).
- [x] Geração de código amigável de sala de 6 dígitos e componente de QR Code vetorial (`QRCodeCard`).
- [x] Lobby tátil da sala Wi-Fi (`WiFiLobby`) com status de conexão em tempo real, cópia de link e detecção de anfitrião.
- [x] Página dedicada de sala e lobby dinâmico em `src/app/room/[roomId]/page.tsx`.
- [x] Conexão direta entre dispositivos na mesma rede sem dependência de servidores centrais.
- [x] Suíte de testes automatizados do protocolo P2P (`tests/transports/p2p-protocol.test.ts`).

---

### ✅ Etapa 6 — Modo Online (Internet) (Concluída)
- [x] Configuração do cliente Supabase isomórfico (`src/lib/supabase/client.ts`).
- [x] Implementação de `RealtimeTransport` (`src/core/transports/realtime-transport.ts`) com WebSockets e canais de Presence/Broadcast.
- [x] Server Actions de gerenciamento de salas online (`src/app/actions/room-actions.ts`).
- [x] Componente unificado `RoomLobby` (`src/components/lobby/room-lobby.tsx`) para salas Wi-Fi e Online.
- [x] Fluxo de criação e entrada por código de 6 dígitos em `/play/[gameId]` e `/room/[roomId]`.
- [x] Suíte de testes automatizados do transporte em tempo real (`tests/transports/realtime-transport.test.ts`).

---

### 🚀 Etapa 7 — Implementação Sequencial dos Jogos (Em Andamento)
1. [x] **Connect 4 (Quatro em Linha)** — *Concluído e homologado nas 3 modalidades com animação de gravidade.*
2. [x] **Ultimate Tic Tac Toe** — *Concluído com direcionamento estrito, minitabuleiros iluminados e escolha livre.*
3. [x] **Nhac Nhac** — *Concluído com engolimento de peças, bandejas de reserva e delay de revelação da linha oponente.*
4. [x] **Tesouro do Dragão** — *Concluído com baralho de 48 cartas, cadeia de dragões, conjuntos da Opção A, término instantâneo com aranhas e empate compartilhado.*
5. [x] **TRIO** — *Concluído com baralho oficial, modos Simples/Picante, mismatch imediato, privacidade visual e cartas estilizadas.*
6. [ ] **Rummikub**
7. [ ] **Cowboys Acelerados no Espaço**
8. [ ] **Entre Linhas**

---

### ⏳ Etapa 8 — Refinamento de UX, Sons e Animações
- [ ] Animações táteis de peças e cartas com física de mola (Motion).
- [ ] Micro-sons táteis para jogadas, vitórias e passagens de turno.
- [ ] Auditoria completa de acessibilidade (WCAG AA).

---

### ⏳ Etapa 9 — Publicação e Produção
- [ ] Configuração de ambiente de produção (Vercel + Supabase).
- [ ] Testes automatizados E2E com Playwright em múltiplas resoluções.
- [ ] Auditoria final de performance no Lighthouse.
