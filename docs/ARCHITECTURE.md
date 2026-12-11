# 🏛️ Arquitetura do Sistema — MesaLivre

## 1. Visão Arquitetural

O MesaLivre foi projetado sob os princípios de **isomorfismo de regras**, **desacoplamento de transporte** e **design reativo**.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CAMADA DE APRESENTAÇÃO                         │
│     Next.js 15 (App Router) • React 19 • Tailwind CSS • Motion          │
│               Modo Claro/Escuro (next-themes) • Zustand                 │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Dispatch de Ação
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    CAMADA DE TRANSPORTE ABSTRATO                        │
│                   Interface Comum: GameTransport                        │
├───────────────────────┬─────────────────────────┬───────────────────────┤
│    LocalTransport     │      P2PTransport       │   RealtimeTransport   │
│ (Em memória / Offline)│  (WebRTC DataChannel)   │  (Supabase WebSockets)│
└───────────┬───────────┴────────────┬────────────┴───────────┬───────────┘
            │                        │                        │
            └────────────────────────┼────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       MOTOR CENTRAL (GAME ENGINE)                       │
│                   Contrato: GameDefinition<TState, TAction>             │
├─────────────────────────────────────────────────────────────────────────┤
│  • Reducer Funcional Puro: (State, Action) => NextState                 │
│  • Validação Estrita com Zod (Segurança contra jogadas inválidas)       │
│  • Máquina de Fases e Turnos                                            │
│  • Projeção de Estado Oculto (State Masking)                            │
│  • Avaliação de Condição de Vitória                                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Princípios de Engenharia

### 2.1. Lógica Pura e Isomórfica
Nenhum arquivo dentro de `src/core/engine` ou `src/core/games/*` pode importar bibliotecas de UI, DOM (`window`, `document`) ou APIs exclusivas do navegador/Node.
- **Vantagem:** A exata mesma regra executa no navegador do cliente (para jogos rápidos offline ou previsão otimista) e no servidor (para validação autoritativa sem risco de trapaça).

### 2.2. Desacoplamento da Interface de Rede
A camada visual interage exclusivamente com a abstração `GameSession`:
```typescript
interface GameTransport {
  sendAction(action: GameAction): Promise<void>;
  onStateUpdate(callback: (state: GameState) => void): () => void;
  disconnect(): void;
}
```
A tela do jogo não se importa se a ação veio de outro jogador clicando no mesmo celular, ou através de um pacote WebRTC, ou via servidor Supabase na nuvem.

### 2.3. Segurança de Informações Ocultas (State Masking)
Para jogos com cartas ou peças secretas (como *Trio* e *Rummikub*):
- O estado total no servidor contém as informações completas.
- Antes de enviar o estado a um participante, o motor executa `maskStateForPlayer(state, playerId)`.
- O payload de rede enviado a um jogador contém apenas as cartas da sua própria mão e as cartas públicas da mesa; os dados dos adversários vêm como objetos opacos `{ count: number }`, impossibilitando cheats via DevTools.

---

## 3. Fluxo de Vida de uma Partida

```text
[Escolha do Jogo na Biblioteca]
               │
               ▼
   [Seleção de Modalidade]
   ├── A. Local (Mesmo aparelho) ──► Inicializa LocalTransport ──► Arena de Jogo
   ├── B. Wi-Fi (Rede local)    ──► Gera Código/QR Code ──► Pareamento WebRTC ──► Arena de Jogo
   └── C. Online (Internet)     ──► Cria Sala Supabase ──► Aguarda Jogadores ──► Arena de Jogo
```

---

## 4. Estrutura dos Diretórios

```text
src/
├── app/               # Rotas e páginas (App Router)
│   ├── layout.tsx     # Shell com ThemeProvider (Light/Dark) e Header
│   ├── page.tsx       # Catálogo e Biblioteca com filtros
│   ├── room/[id]/     # Lobby de espera
│   └── play/[gameId]/ # Arena do jogo ativo
├── core/
│   ├── engine/        # Motor, contratos e tipagens
│   ├── transports/    # Local, P2P e Realtime
│   └── games/         # Módulos isolados de cada jogo
├── components/
│   ├── ui/            # Design system tátil primitivo
│   ├── layout/        # Cabeçalho, alternador de tema, rodapé
│   ├── lobby/         # Código da sala, participantes, QR Code
│   └── games/         # Telas, tabuleiros e componentes de cada jogo
├── lib/               # Utilitários, hooks de som, persistência local
└── stores/            # Estados globais Zustand (PlayerStore, RoomStore)
```
