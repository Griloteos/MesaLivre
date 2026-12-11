# 📖 Regras e Especificações Funcionais — Plataforma de Jogos MesaLivre
**Versão:** 1.1 (Atualizada com confirmações completas dos manuais)  
**Finalidade:** Documento de referência normativa para implementação dos jogos na plataforma.  
**Diretriz de Fidelidade:** Implementar exclusivamente regras descritas como confirmadas. Não inventar regras para preencher lacunas. Quando houver decisões de design ou regras, consultar previamente o usuário.

---

## Índice
1. [Tesouro do Dragão](#1-tesouro-do-dragão)
2. [TRIO](#2-trio)
3. [Ultimate Tic Tac Toe](#3-ultimate-tic-tac-toe)
4. [Rummikub (Clássico)](#4-rummikub-edição-clássica)
5. [Cowboys Acelerados no Espaço](#5-cowboys-acelerados-no-espaço)
6. [Entre Linhas](#6-entre-linhas)
7. [Nhac Nhac](#7-nhac-nhac)

---

## 1. Tesouro do Dragão
* **Jogadores:** 2 a 6.
* **Componentes:** 48 cartas (11 Dragão, 8 Baú, 8 Anel, 6 Candelabro, 4 Bola, 4 Carro, 4 Boneca, 3 Aranha).
* **Preparação:** 48 cartas viradas para baixo em grade 6×8.
* **Turno:** Revela uma carta da grade por vez. Pode parar voluntariamente para recolher conjuntos de itens completos. Aranha encerra o turno imediatamente sem coleta. Dragão como primeira carta ativa a cadeia de dragões; se aparecer após outro item, encerra o turno sem coleta.
* **Fim e Vencedor:** Quando restam apenas as 3 aranhas. Vence quem tiver mais cartas. Em caso de empate na liderança, o **empate é compartilhado** (vitória compartilhada entre os líderes).
* **Status:** **100% Confirmado.**

---

## 2. TRIO (Kaya Miyano / PaperGames)
* **Jogadores:** 2 a 6 (Individual ou Equipes).
* **Componentes:** 36 cartas (1 a 12, 3 cópias de cada).
* **Status:** **100% Confirmado.**
* **Modo 2 Jogadores:** Cartas 11 e 12 removidas (baralho de 1 a 10). 10 cartas na mão de cada um e 10 no centro.
* **Modo 3 a 6 Jogadores:** Distribuição proporcional de mãos e centro.
* **Modo Equipes (4 ou 6 Jogadores):**
  * 2 times de 2 (4 jogadores) ou 3 times de 2 (6 jogadores). Parceiros sentam-se em posições opostas.
  * Todas as cartas são distribuídas (sem centro).
  * Troca secreta de 1 carta no início da partida.
  * Nova troca de 1 carta sempre que qualquer time conquista um trio.
  * Única comunicação permitida é a troca; trios contam para a equipe.
* **Mão Secreta:** Mãos organizadas em ordem crescente. Jogadores só podem pedir a carta mínima ou máxima da mão de alguém.
* **Vitória:** 3 trios quaisquer (Simples) ou 2 trios conectados (Picante) ou trio de 7.

---

## 3. Ultimate Tic Tac Toe
* **Jogadores:** 2.
* **Componentes:** Grade 3×3 de minitabuleiros 3×3 (81 casas).
* **Status:** **100% Confirmado.**
* **Mecânica:** O quadrante escolhido no minitabuleiro direciona o adversário para o minitabuleiro correspondente no tabuleiro global.
* **Free Move:** Se for direcionado para minitabuleiro já conquistado ou cheio, joga livremente em qualquer outro disponível.
* **Vitória:** Conquistar 3 minitabuleiros em linha no tabuleiro global.

---

## 4. Rummikub (Edição Clássica)
* **Jogadores:** 2 a 4.
* **Componentes:** 106 peças (104 numeradas 1-13 em 4 cores, 2 cópias + 2 curingas) e suportes.
* **Status:** **100% Confirmado.**
* **Abertura Inicial:** Mínimo de 30 pontos formados exclusivamente com peças do próprio suporte.
* **Curingas (Confirmado):** Vale o número que representa na abertura; vale -30 pontos se sobrar no suporte; pode ser substituído pela peça exata para reuso obrigatório no mesmo turno.

---

## 5. Cowboys Acelerados no Espaço (Ludens Spirit)
* **Jogadores:** 2 a 6.
* **Componentes:** 72 cartas redondas (6 figuras × 1 a 5 quantidades × 7 cores) e tabuleiro 3×3.
* **Status:** **100% Confirmado.**
* **Modalidade 1 (Simultâneo / Tempo Real):** Sem turnos. Mão de 3 cartas. Descarte rápido sobre a pilha central combinando cor, figura ou quantidade e falando em voz alta. Vence quem zerar monte e mão.
* **Modalidade 2 (Tabuleiro 3×3 por Turnos):** Mão de 2 cartas. Sobrepor em carta com característica em comum ou colocar em quadrante vazio. Alinhar 3 cartas com característica em comum recolhe todas as cartas das 3 pilhas. (2 jogadores: melhor de 3 rodadas; 3 a 6 jogadores: mais cartas coletadas no fim).

---

## 6. Entre Linhas (PaperGames)
* **Jogadores:** 2 a 6 (Cooperativo).
* **Status:** **100% Confirmado.**
* **Tamanhos da Grade:**
  * Expresso (3×3) — Letras A–C e Números 1–3 (~5 min).
  * Clássico (4×4) — Letras A–D e Números 1–4 (~5 min).
  * Expert (5×5) — Letras A–E e Números 1–5 (~10 min).
* **Dificuldade do Vocabulário (Exigência do Usuário):** 3 níveis selecionáveis: Fácil, Médio e Difícil.
* **Cronômetro (Exigência do Usuário):** Opção de ativar ou desativar o cronômetro na configuração da partida.
* **Mecânica:** Dica secreta com uma única palavra conectando o cruzamento de duas palavras da tabela. Acerto preenche a tabela; erro descarta.

---

## 7. Nhac Nhac (Galápagos Jogos)
* **Jogadores:** 2.
* **Componentes:** Grade 3×3 e 12 peças (6 azuis, 6 laranjas: 2P, 2M, 2G).
* **Status:** **100% Confirmado.**
* **Mecânica:** Peças maiores cobrem menores.
* **Regra de Derrota e Exibição Visual (Exigência do Usuário):** Se mover uma peça e revelar 3 peças alinhadas do oponente, derrota imediata. A interface deve **primeiro realçar as 3 peças alinhadas** do oponente no tabuleiro e, somente após a exibição clara, abrir o modal de vitória/derrota.
