# 🌐 Multiplayer & Modos de Conexão — MesaLivre

## 1. Visão Geral das Três Modalidades

O MesaLivre oferece flexibilidade total para conectar jogadores, cobrindo cenários com e sem internet.

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        MODALIDADES DISPONÍVEIS                         │
├─────────────────────┬───────────────────────────┬──────────────────────┤
│ A. COMPARTILHADO    │ B. REDE LOCAL (WI-FI)     │ C. ONLINE (INTERNET) │
├─────────────────────┼───────────────────────────┼──────────────────────┤
│ 1 Aparelho físico   │ Vários aparelhos no Wi-Fi │ Participantes remotos│
│ 100% Offline        │ WebRTC DataChannels P2P   │ Supabase Realtime    │
│ Cortina Privacidade │ Código curto / QR Code    │ Servidor autoritativo│
└─────────────────────┴───────────────────────────┴──────────────────────┘
```

---

## 2. Modalidade A: Dispositivo Compartilhado (Pass & Play)

- **Cenário:** Amigos ou família no sofá utilizando um único celular, tablet ou notebook.
- **Funcionamento:**
  - A partida roda inteiramente na memória do navegador.
  - Indicador visual e sonoro de alternância de turno informa quem deve agir.
  - **Cortina de Privacidade:** Para jogos com cartas ou recursos ocultos, a tela entra em modo protegido com a instrução *"Passe o dispositivo para [Jogador]"* antes de revelar as informações secretas.

---

## 3. Modalidade B: Rede Local (Wi-Fi) via WebRTC P2P

- **Desafio Técnico:** Navegadores não permitem escaneamento aberto de rede local (mDNS/SSDP) por isolamento de segurança (*sandbox*).
- **Solução — Pareamento por WebRTC DataChannel:**
  1. O anfitrião cria a sala e atua como *Host*. O sistema gera um código alfanumérico curto (ex: `MESA42`) e um QR Code.
  2. Os participantes apontam a câmera ou digitam o código na mesma rede.
  3. A sinalização inicial ocorre em milissegundos via WebSocket leve.
  4. Uma vez estabelecido o canal `RTCDataChannel`, a troca de jogadas ocorre diretamente entre os celulares/computadores, com latência quase nula e sem enviar dados de jogadas a servidores externos.
  5. **Fallback:** Caso o roteador Wi-Fi tenha *Client Isolation* (comum em redes públicas), o sistema comuta silenciosamente para a sala online do Supabase sem que os jogadores percebam.

---

## 4. Modalidade C: Online (Internet) com Supabase Realtime

- **Cenário:** Jogadores em locais e redes diferentes.
- **Arquitetura Autoritativa:**
  - As ações chegam ao servidor via WebSocket ou Server Action.
  - O servidor valida com o `GameEngine` antes de aceitar.
  - Se válida, o estado é atualizado no banco PostgreSQL e transmitido via broadcast.
- **Mascaramento de Dados:** Cada participante recebe apenas o estado autorizado para ele (`maskStateForPlayer`), impedindo leitura indevida de cartas adversárias.
- **Tratamento de Desconexão e Reconexão:**
  - O sistema monitora batimentos de presença (*Heartbeat*).
  - Se um jogador cair, seu status muda para *"Desconectado (Aguardando...)"*.
  - Ao reabrir o site, o `guest_id` gravado no navegador reconhece a vaga do jogador e restaura a partida instantaneamente com o snapshot mais recente.
