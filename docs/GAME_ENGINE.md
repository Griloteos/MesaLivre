# ⚙️ Motor de Jogos (Game Engine) — MesaLivre

## 1. Visão Geral

O Game Engine do **MesaLivre** é o núcleo desacoplado responsável por orquestrar partidas de qualquer jogo da plataforma. Ele garante:
1. Regras testáveis sem abrir o navegador.
2. Imutabilidade do estado através de Reducers funcionais puros.
3. Compatibilidade com qualquer meio de transporte (Local, Wi-Fi P2P ou Online).

---

## 2. Contrato Universal: `GameDefinition`

Cada jogo deve implementar a interface TypeScript abaixo:

```typescript
export interface PlayerInfo {
  id: string;
  nickname: string;
  avatarId: string;
  seatOrder: number;
}

export interface GameDefinition<TState, TAction> {
  // Identificação e Metadados
  id: string;
  name: string;
  version: string;
  minPlayers: number;
  maxPlayers: number;

  // Inicialização
  init(players: PlayerInfo[], options?: Record<string, unknown>): TState;

  // Validação Estrita de Ação
  validateAction(state: TState, action: TAction, playerId: string): {
    valid: boolean;
    error?: string;
  };

  // Reducer Puro: Processamento de Jogada
  reducer(state: TState, action: TAction, playerId: string): TState;

  // Verificação de Vitória ou Encerramento
  checkGameOver(state: TState): {
    isOver: boolean;
    winnerId?: string | null; // null em caso de empate
    reason?: string;
  };

  // Máscara de Privacidade para Informações Secretas
  maskStateForPlayer(state: TState, playerId: string): Partial<TState>;
}
```

---

## 3. Ciclo de Processamento de Ação

O processamento segue um pipeline rigoroso para garantir integridade:

```text
[Ação Disparada pelo Jogador]
            │
            ▼
    [1. Validação de Turno]
    └─ É a vez deste jogador agir? (Sim / Não)
            │
            ▼
    [2. Validação de Schema (Zod)]
    └─ O payload da ação possui tipos e limites válidos?
            │
            ▼
    [3. Validação de Regra (GameDefinition.validateAction)]
    └─ A jogada é permitida pelo estado atual das peças?
            │
            ▼
    [4. Aplicação Pura (GameDefinition.reducer)]
    └─ Gera newState = f(oldState, action)
            │
            ▼
    [5. Avaliação de Vitória (GameDefinition.checkGameOver)]
    └─ A partida chegou ao fim? Houve vencedor ou empate?
            │
            ▼
    [6. Broadcast / Persistência]
    └─ Atualiza estado local e transmite aos canais remotos
```

---

## 4. Estratégia de Testes Unitários das Regras

Cada jogo implementado possui uma suíte dedicada em `rules.test.ts`.

### Exemplo (Connect 4):
- Testa vitória horizontal, vertical e diagonal.
- Testa empate com tabuleiro cheio.
- Impede jogadas em colunas já cheias.
- Impede ações fora do turno do jogador.
- Garante que o estado anterior não seja modificado por referência (imutabilidade).
