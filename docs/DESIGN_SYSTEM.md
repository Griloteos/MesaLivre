# 🎨 Design System & Identidade Visual — MesaLivre

> "Uma experiência visual viva, tátil e amigável que remete à sensação física dos jogos de tabuleiro, com suporte impecável a Modo Claro e Modo Escuro."

---

## 1. Conceito: *Modern Tactile Boardgame*

O objetivo é afastar-se totalmente de interfaces genéricas de inteligência artificial ou de painéis administrativos corporativos.
A plataforma deve transmitir acolhimento, diversão e clareza para crianças, jovens, adultos e idosos.

### Diretrizes Centrais
- **Sensação Física e Tátil:** Botões têm relevo sutil (efeito 3D suave que pressiona ao toque), sombras projetadas em camadas e cantos generosamente arredondados (`rounded-2xl` e `rounded-3xl`).
- **Alvos de Toque Amplos:** Elementos interativos possuem área mínima de **48×48px**, perfeitos para touchscreens e dedos de todas as idades.
- **Hierarquia Clara:** O jogador da vez, as ações disponíveis e os alertas são imediatamente perceptíveis em menos de 2 segundos de relance.

---

## 2. Paleta de Cores: Modo Claro & Modo Escuro

A plataforma adota um sistema de variáveis CSS semânticas integradas ao Tailwind CSS.

### 2.1. Superfícies e Fundos

| Elemento Semântico | Modo Claro (Warm Canvas) | Modo Escuro (Deep Cozy Slate) |
| :--- | :--- | :--- |
| **Fundo da Página (`bg-canvas`)** | `#F8F6F0` (Papel linho quente) | `#0F1117` (Ardósia profunda) |
| **Superfície de Cards (`bg-surface`)**| `#FFFFFF` (Branco puro tátil) | `#1A1D27` (Ardósia média elevada) |
| **Bordas Sutis (`border-subtle`)** | `#E5E0D5` (Linho sutil) | `#2A2F3D` (Grafite acolhedor) |
| **Texto Primário (`text-primary`)** | `#1C1917` (Carvão suave 950) | `#F8FAFC` (Gelo suave 50) |
| **Texto Secundário (`text-muted`)** | `#78716C` (Arenito médio) | `#94A3B8` (Azul acinzentado) |

### 2.2. Cores de Identidade da Marca
- **Coral Lúdico (`brand-primary`):** `#FF5A36` — Estimulante, divertido e caloroso.
- **Azul Índigo (`brand-secondary`):** `#2E5BFF` — Confiança, clareza e foco em ações secundárias.
- **Âmbar Ouro (`brand-accent`):** `#F59E0B` — Destaques, coroas e premiações.
- **Esmeralda (`brand-success`):** `#10B981` — Confirmações, vez ativa e jogadas válidas.
- **Rubi Suave (`brand-danger`):** `#EF4444` — Erros, penalidades e botões destrutivos.

### 2.3. Cores de Jogadores (Testadas para Acessibilidade/Daltonismo)
Cada jogador na mesa recebe uma cor distinta e um ícone identificador (forma geométrica) para não depender apenas da visão cromática:
1. **Jogador 1:** Azul Safira (`#2563EB`) + Ícone Círculo
2. **Jogador 2:** Laranja Coral (`#EA580C`) + Ícone Quadrado
3. **Jogador 3:** Verde Esmeralda (`#059669`) + Ícone Triângulo
4. **Jogador 4:** Roxo Ametista (`#9333EA`) + Ícone Diamante
5. **Jogador 5:** Amarelo Dourado (`#D97706`) + Ícone Estrela
6. **Jogador 6:** Turquesa Oceano (`#0D9488`) + Ícone Hexágono

---

## 3. Tipografia

- **Família de Títulos e Números:** `Plus Jakarta Sans` ou `Outfit`  
  *Justificativa:* Formas geométricas arredondadas, alegres e modernas, conferindo personalidade forte aos placares, títulos de jogos e botões.
- **Família de Leitura e Regras:** `Inter`  
  *Justificativa:* Excelente legibilidade em telas pequenas e altas taxas de contraste, ideal para textos de ajuda e instruções de turno.

---

## 4. Animações e Microinterações (Emil Kowalski Style)

- **Física de Mola (Spring Physics):**  
  Todas as peças e cartas utilizam transições elásticas naturais (`stiffness: 400`, `damping: 30`) em vez de interpolações lineares artificiais.
- **Feedback de Clique Tátil:**  
  Ao clicar em botões ou peças, o elemento se desloca `2px` para baixo no eixo Y (`translate-y-[2px]`) com redução sutil da sombra inferior, simulando um botão físico de arcade ou peça de madeira.
- **Indicador do Jogador da Vez:**  
  Um anel de luz pulsante e suave circunda o avatar e a borda do tabuleiro do jogador ativo, sem ser agressivo aos olhos.

---

## 5. Componentes Principais

### 5.1. Alternador de Modo Claro/Escuro (Theme Switcher)
- Botão localizado no cabeçalho com ícones táteis de Sol (☀️) e Lua (🌙).
- Transição de cores suave (`transition-colors duration-300`) sem cintilação (*flash of unstyled content*).
- Salva a preferência em `localStorage` e respeita a preferência do sistema operacional (`prefers-color-scheme`) como padrão.

### 5.2. Card de Jogo (Game Card)
- **Capa:** Imagem ilustrativa ou vetor estilizado do jogo.
- **Badge de Status:**
  - 🟢 *Pronto para Jogar*
  - 🟡 *Em Desenvolvimento*
  - ⚪ *Aguardando Regras*
- **Metadados em Pílulas (Pills):**
  - Número de jogadores (ex: `2 a 4 Jogadores`)
  - Tempo médio (ex: `20 min`)
  - Faixa etária (ex: `+7 anos`)
- **Botão de Ação:** Destacado, com estado desabilitado intuitivo para jogos pendentes.

### 5.3. Cortina de Privacidade (Privacy Shield)
- Utilizada no modo de tela compartilhada para jogos com cartas ocultas.
- Oculta imediatamente a área do tabuleiro com uma sobreposição fosca.
- Mensagem clara: *"Passe o dispositivo para [Nome do Jogador]"*.
- Botão amplo *"Estou pronto para ver minhas cartas"*.
