# 💾 Banco de Dados & Persistência — MesaLivre

## 1. Visão Geral

O modelo de dados do **MesaLivre** foi concebido para atender à regra fundamental: **Sem necessidade de cadastro ou senhas de usuários**.

A persistência no PostgreSQL (via Supabase) gerencia:
1. Catálogo e regras cadastradas dos jogos.
2. Salas de espera (lobbies) e participantes temporários.
3. Sessões ativas de partidas com estado serializado e histórico de ações.

---

## 2. Diagrama de Relacionamento de Entidades (ERD)

```text
┌────────────────┐           ┌────────────────┐
│     GAMES      │ 1       N │   GAME_ROOMS   │
│────────────────│───────────│────────────────│
│ id (PK)        │           │ id (PK, UUID)  │
│ name           │           │ code (UNIQUE)  │
│ min_players    │           │ game_id (FK)   │
│ max_players    │           │ mode           │
│ status         │           │ host_player_id │
└────────────────┘           └────────┬───────┘
                                      │ 1
                         ┌────────────┴────────────┐
                         │ N                       │ 1
                 ┌───────▼────────┐        ┌───────▼────────┐
                 │  ROOM_PLAYERS  │        │ GAME_SESSIONS  │
                 │────────────────│        │────────────────│
                 │ id (PK, UUID)  │        │ id (PK, UUID)  │
                 │ room_id (FK)   │        │ room_id (FK)   │
                 │ player_id      │        │ game_id (FK)   │
                 │ nickname       │        │ game_state     │
                 │ avatar_id      │        │ turn_number    │
                 │ seat_order     │        └───────┬────────┘
                 └────────────────┘                │ 1
                                                   │ N
                                           ┌───────▼────────┐
                                           │  GAME_ACTIONS  │
                                           │────────────────│
                                           │ id (PK, BIGINT)│
                                           │ session_id(FK) │
                                           │ player_id      │
                                           │ action_type    │
                                           │ action_payload │
                                           └────────────────┘
```

---

## 3. Esquema DDL SQL

```sql
-- Habilita extensão para geração de UUIDv4
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Catálogo de Jogos
CREATE TABLE games (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    min_players INT NOT NULL CHECK (min_players >= 1),
    max_players INT NOT NULL CHECK (max_players >= min_players),
    estimated_duration_min INT NOT NULL,
    recommended_age TEXT NOT NULL,
    difficulty_level TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Salas de Jogos
CREATE TABLE game_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(6) UNIQUE NOT NULL,
    game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    mode TEXT NOT NULL CHECK (mode IN ('local_wifi', 'online')),
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished', 'abandoned')),
    host_player_id UUID NOT NULL,
    max_players INT NOT NULL,
    settings_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Participantes da Sala
CREATE TABLE room_players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
    player_id UUID NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    avatar_id TEXT NOT NULL,
    seat_order INT NOT NULL,
    is_host BOOLEAN DEFAULT FALSE,
    is_connected BOOLEAN DEFAULT TRUE,
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (room_id, player_id),
    UNIQUE (room_id, seat_order)
);

-- 4. Sessões de Partidas em Andamento
CREATE TABLE game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID UNIQUE NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
    game_id TEXT NOT NULL REFERENCES games(id),
    current_turn_player_id UUID,
    turn_number INT NOT NULL DEFAULT 1,
    game_state JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
    winner_player_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Histórico de Ações da Partida
CREATE TABLE game_actions (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
    player_id UUID NOT NULL,
    turn_number INT NOT NULL,
    action_type TEXT NOT NULL,
    action_payload JSONB NOT NULL,
    resulting_state_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices essenciais para consultas de tempo real
CREATE INDEX idx_game_rooms_code ON game_rooms(code);
CREATE INDEX idx_room_players_room ON room_players(room_id);
CREATE INDEX idx_game_actions_session ON game_actions(session_id, turn_number);
```

---

## 4. Estratégia de Persistência Local (Offline & Preferences)

Para o **Modo A (Dispositivo Compartilhado)** e preferências de usuário, não há necessidade de banco na nuvem. Os dados são mantidos em `localStorage`:

```typescript
interface LocalPreferences {
  guestId: string;       // UUIDv4 persistente
  nickname: string;      // Apelido recente
  avatarId: string;      // Avatar escolhido
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  hapticFeedback: boolean;
}
```

No modo compartilhado local, se a aba do navegador for recarregada acidentalmente, o estado da partida atual é recuperado automaticamente do `sessionStorage` ou `indexedDB`.
