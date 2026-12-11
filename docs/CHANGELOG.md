# 📝 Histórico de Mudanças (Changelog) — MesaLivre

Todas as alterações relevantes do projeto serão registradas neste arquivo, seguindo o padrão de versionamento semântico.

---

## [0.10.0] — 2026-12-11
### Adicionado
- **Implementação Completa do TRIO (Kaya Miyano / PaperGames):**
  - Baralho canônico de 30 cartas (2 jogadores, 1-10) ou 36 cartas (3-6 jogadores, 1-12).
  - Distribuição proporcional de cartas entre mãos e centro conforme número de jogadores.
  - Mãos ordenadas secretamente em ordem crescente (regra oficial).
  - Mecânica de revelação: Centro da mesa OU menor/maior carta de qualquer mão.
  - Regra estrita de mismatch: virar números diferentes encerra o turno imediatamente.
  - **Modo Simples:** Vitória com 3 trios quaisquer ou com o trio do número 7.
  - **Modo Picante:** Vitória com 2 trios conectados (1↔8, 2↔5, 3↔10, 4↔11, 6↔12) ou com o trio do número 7.
  - Cortina de Privacidade para Pass & Play: oculta a tela entre trocas de jogadores.
  - Cartas com estética de baralho sofisticada (verso roxo com textura, frente com gradiente suave e número em destaque).
  - Suíte de testes unitários Vitest (`tests/games/trio.test.ts`).
  - Interface na arena com selector visual entre Modo Simples e Modo Picante.

---
### Corrigido e Aprimorado
- **Tesouro do Dragão (Ajustes de Regras e Fidelidade ao Manual):**
  - **Anel:** Requisito ajustado para apenas 1 carta por conjunto.
  - **Mecânica de Coincidência (Mismatch):** Se o jogador virar cartas de itens diferentes no mesmo turno (ex: Bola e depois Carro), o turno encerra imediatamente e as cartas voltam para baixo.
  - **Penalidade Severa da Aranha:** Ao virar uma Aranha, ela sai imediatamente do jogo (`spider_removed`), o jogador perde todos os seus pontos acumulados e todas as suas cartas previamente recolhidas são devolvidas e **reembaralhadas aleatoriamente entre as cartas ativas no tabuleiro**.
  - **Emoji da Boneca:** Substituído o glifo não-renderizável `🪆` por `🧸` (compatível com todos os sistemas operacionais e navegadores).
  - **Placar Visual Chamativo:** Redesenho completo do placar dos jogadores com cards individuais, avatares ampliados, coroa de líder, contadores em destaque e mini galeria de ícones dos tesouros acumulados.

---

## [0.9.0] — 2026-12-11
### Adicionado
- **Implementação Completa de Tesouro do Dragão:**
  - Baralho canônico oficial de 48 cartas com distribuição exata (11 Dragões, 8 Baús, 8 Anéis, 6 Candelabros, 4 Bolas, 4 Carros, 4 Bonecas e 3 Aranhas) em `src/core/games/tesouro-do-dragao/`.
  - Requisitos de coleta da Opção A confirmada: Bolas (2), Carros (2), Bonecas (2), Candelabros (3), Baús (4) e Anéis (4).
  - Mecânica de Cadeia de Dragões com exceção exclusiva da 1ª carta revelada no turno.
  - Penalidade de Aranha (perda imediata do turno sem coleta) e cronômetro de visualização com botão para passar a vez.
  - Encerramento automático instantâneo quando restam apenas as 3 cartas de aranha na mesa.
  - Empate compartilhado (vitória dividida entre os participantes com maior contagem de cartas).
  - Suporte na arena para 2 a 6 jogadores locais com adição dinâmica de nomes e avatares.
  - Suíte de testes unitários dedicada no Vitest (`tests/games/tesouro-do-dragao.test.ts`).
  - Suporte a turnos multi-ações na `GameEngine` através do hook de controle de avanço `shouldAdvanceTurn`.

---

## [0.8.1] — 2026-12-11
### Corrigido
- **Nhac Nhac (Controle de Turnos e Seleção Atômica):**
  - Correção do avanço prematuro de turno: a seleção de peças na reserva ou no tabuleiro agora é tratada como estado local da interface (UI) e a ação `MAKE_MOVE` é despachada em etapa atômica única apenas quando o jogador clica na casa de destino.
  - O jogador ativo pode selecionar e desselecionar peças livremente sem avançar o turno do adversário.
  - Sincronização do delay de 1.8 segundos no modal de vitória ao revelar linha oculta do oponente, garantindo que o tabuleiro mostre as 3 peças expostas piscando antes de abrir o popup.

---

## [0.8.0] — 2026-12-10
### Adicionado
- **Implementação Completa do Ultimate Tic Tac Toe:**
  - Módulos `types.ts`, `rules.ts` e `definition.ts` com cálculo de 9 minitabuleiros, direcionamento obrigatório, escolha livre (Free Move) e alinhamento global.
  - Testes unitários com Vitest (`tests/games/ultimate-tic-tac-toe.test.ts`) validando lances livres, direcionamentos, vitórias em minitabuleiros e vitória global.
  - Componente de tabuleiro `UltimateTicTacToeBoard` (`src/components/games/ultimate-tic-tac-toe/board.tsx`) com bordas iluminadas dinâmicas e overlays de conquista.
- **Implementação Completa do Nhac Nhac (Gobblet Gobblers):**
  - Módulos `types.ts`, `rules.ts` e `definition.ts` com hierarquia de tamanhos de peças (Grande > Média > Pequena), engolimento/sobreposição e movimentação do tabuleiro.
  - Regra crítica de derrota imediata ao levantar peça que revela linha de 3 do oponente.
  - Testes unitários com Vitest (`tests/games/nhac-nhac.test.ts`) cobrindo todas as ações e a condição crítica de revelação.
  - Componente de tabuleiro `NhacNhacBoard` (`src/components/games/nhac-nhac/board.tsx`) com bandejas táteis de reservas Azul e Laranja, e fluxo visual com delay de 1.8s destacando as 3 peças expostas antes do modal de vitória.
- **Integração na Arena:** Suporte completo aos 3 jogos (`connect-4`, `ultimate-tic-tac-toe` e `nhac-nhac`) na rota `/play/[gameId]`.

---

## [0.7.1] — 2026-12-10
### Adicionado
- **Confirmação Integral dos Manuais Oficiais e Diretrizes Específicas do Usuário:**
  - **TRIO (Equipes):** Regras de 4 ou 6 jogadores (parceiros opostos, 36 cartas distribuídas, sem centro, troca inicial secreta e nova troca a cada trio conquistado).
  - **Nhac Nhac:** Regra de derrota imediata por revelação de 3 peças do oponente, com diretriz visual obrigatória de primeiro realçar as 3 peças alinhadas no tabuleiro antes de abrir o modal de vitória.
  - **Rummikub:** Confirmação oficial das regras dos Curingas (pontuação na abertura, substituição para reuso no turno e penalidade de -30 pontos).
  - **Entre Linhas:** Especificação dos modos Expresso (3×3), Clássico (4×4) e Expert (5×5), com requisitos de 3 níveis de vocabulário (Fácil, Médio e Difícil) e opção liga/desliga de cronômetro.
  - **Cowboys Acelerados no Espaço:** Regras completas das 72 cartas e das 2 modalidades (Modalidade 1: Simultâneo em tempo real; Modalidade 2: Velho-Oeste estratégico em tabuleiro 3×3 por turnos).

---

## [0.7.0] — 2026-12-10
### Adicionado
- **Documentação Normativa de Regras (Versão 1.0):**
  - Criação do documento mestre `docs/GAME_RULES.md` contendo todas as especificações e regras funcionais fornecidas pelo usuário.
  - Criação dos documentos individuais dedicados em `docs/games/`:
    - `docs/games/ultimate-tic-tac-toe.md` (100% confirmado, sem pendências).
    - `docs/games/trio.md` (Regras principais de 3-6 jogadores e variante oficial para 2 jogadores confirmada).
    - `docs/games/tesouro-do-dragao.md` (Composição de 48 cartas, fluxo de turnos, cadeia de dragões e fim por aranhas).
    - `docs/games/rummikub.md` (106 peças, combinações, abertura de 30 pontos e pontuação).
    - `docs/games/nhac-nhac.md` (Hierarquia de tamanhos de peças, sobreposição e pendências registradas).
    - `docs/games/cowboys-acelerados-no-espaco.md` (Status: Bloqueado para implementação definitiva até recebimento do manual).
    - `docs/games/entre-linhas.md` (Estrutura cooperativa documentada e pendências registradas).
  - Animação tátil de gravidade e rebote (spring bounce) das peças no Connect 4.

---

## [0.6.0] — 2026-12-10
### Adicionado
- **Etapa 6 Concluída (Modo Online na Internet & Supabase Realtime):**
  - Implementação do cliente Supabase isomórfico (`src/lib/supabase/client.ts`) com suporte a canais em tempo real e reconexão automática.
  - Implementação do transporte `RealtimeTransport` (`src/core/transports/realtime-transport.ts`) usando WebSockets/Supabase Realtime Broadcast e Presence.
  - Criação de Server Actions para gerenciamento de salas online (`src/app/actions/room-actions.ts`) com suporte a criação de salas, verificação de lotação e reconexão por `guestId`.
  - Criação do componente unificado `RoomLobby` (`src/components/lobby/room-lobby.tsx`) com visualização de participantes conectados, identificação de Host e status de validação no servidor.
  - Suporte completo no fluxo da página `/play/[gameId]` e `/room/[roomId]` para criação e entrada em salas online através do código compartilhado.
  - Criação de suíte de testes do transporte online em tempo real (`tests/transports/realtime-transport.test.ts`).

---

## [0.5.0] — 2026-12-10
### Adicionado
- **Etapa 5 Concluída (Modo Local em Rede Wi-Fi):**
  - Implementação do transporte ponto a ponto `P2PTransport` via WebRTC DataChannels com protocolo de mensagens binárias/JSON (`src/core/transports/p2p-transport.ts`).
  - Criação do componente `QrCard` (`src/components/lobby/qr-card.tsx`) com renderização de QR Code instantâneo e código de 6 dígitos para entrada sem digitação.
  - Criação da tela de sala de espera `WifiLobby` (`src/components/lobby/wifi-lobby.tsx`) com lista de participantes na mesma rede, identificação do Anfitrião (Host) e controle de início de partida.
  - Criação da página dinâmica de recepção `/room/[roomId]/page.tsx` para entrada direta via leitura de QR Code em smartphones.
  - Integração do fluxo de criação e entrada em salas Wi-Fi na página `/play/[gameId]`.
  - Criação de suíte de testes automatizados do protocolo P2P (`tests/transports/p2p-protocol.test.ts`) validando autoridade do Host e sincronização em tempo real.

---

## [0.4.0] — 2026-12-10
### Adicionado
- **Etapa 4 Concluída (Modo Local Compartilhado / Pass & Play):**
  - Implementação completa das regras do jogo âncora **Connect 4** (`types.ts`, `rules.ts` e `definition.ts`) com cálculo puro de gravidade e verificação matemática de vitória em 4 direções.
  - Criação de suíte de testes unitários do Connect 4 (`tests/games/connect-4.test.ts`) validando vitórias horizontais, verticais, diagonais e bloqueio de colunas cheias.
  - Criação do componente `TurnHeader` com placar tátil, avatares dos participantes e anel de luz pulsante indicando o jogador da vez.
  - Criação do componente `Connect4Board` interativo com mira de hover superior, animação tátil de fichas caindo e realce pulsante dourado nas 4 células vencedoras.
  - Criação do componente `PrivacyShield` (Cortina de Privacidade) para jogos locais com cartas secretas no mesmo aparelho.
  - Criação do modal comemorativo `GameOverModal` com troféu, motivo da vitória e botão para revanche imediata.
  - Criação do modal de ajuda e regras rápidas integrado ao cabeçalho da partida.
  - Integração da arena completa com `LocalTransport` e persistência na página `/play/[gameId]`.

---

## [0.3.0] — 2026-12-10
### Adicionado
- **Etapa 3 Concluída (Game Engine & Contratos Universais):**
  - Implementação do contrato universal `GameDefinition<TState, TAction>` em `src/core/engine/types.ts`.
  - Implementação da máquina de turnos (`TurnMachine`) com controle de assentos, sentido horário/anti-horário e pulo de turnos.
  - Implementação do gerenciador de sessões e ciclo de vida (`GameSessionManager`) com validação autoritativa, reducers puros, auditoria de histórico com timestamp e projeção segura de estado oculto (*State Masking*).
  - Implementação da interface de transporte universal (`GameTransport`) em `src/core/transports/base.ts`.
  - Implementação do transporte em memória para partidas locais (`LocalTransport`) em `src/core/transports/local-transport.ts`.
  - Configuração do Vitest e criação de suíte completa de testes automatizados (`tests/engine/game-engine.test.ts`) validando todo o ciclo do motor.

---

## [0.2.0] — 2026-12-10
### Adicionado
- **Etapa 2 Concluída (Interface Principal & Design System):**
  - Estrutura completa Next.js 15 + TypeScript + Tailwind CSS configurada.
  - Implementação do Design System tátil (*Modern Tactile Boardgame*) com variáveis de Modo Claro e Modo Escuro (`next-themes`).
  - Criação do componente `ThemeToggle` (Alternador de tema Claro/Escuro sem flash).
  - Criação do gerenciamento de identificação temporária e avatares com persistência local em `localStorage` (`usePlayerStore`).
  - Criação do `Header` com identidade visual expressiva e modal de troca rápida de apelido e avatar.
  - Criação do catálogo completo de jogos com os 8 jogos iniciais, seus metadados, badges de status e cores de identidade.
  - Página Inicial (`/`) completa com Hero amigável, explicação das 3 modalidades, abas de filtro por quantidade de pessoas (2, até 4, 5+ e Todos) e grade de cards táteis responsivos.
  - Página de Configuração de Partida (`/play/[gameId]`) com seleção de modalidade (Mesmo Aparelho, Rede Wi-Fi ou Online), gerador de código de sala e participantes.

---

## [0.1.0] — 2026-12-10
### Adicionado
- **Etapa 1 Concluída:**
  - Especificação e aprovação da arquitetura desacoplada do projeto.
  - Documentação completa do sistema: `README.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `DATABASE.md`, `GAME_ENGINE.md`, `MULTIPLAYER.md` e `ROADMAP.md`.
  - Inclusão formal do suporte a **Modo Claro e Modo Escuro** nativo na especificação do Design System.
  - Modelagem do banco de dados relacional sem dependência de contas permanentes.
  - Definição do catálogo com os 8 jogos iniciais e metadados.
