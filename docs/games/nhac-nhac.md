# Especificação de Regras — Nhac Nhac (Gobblet Gobblers)

## 1. Identificação
* **Editora:** Galápagos Jogos.
* **Jogadores:** 2 (Azul vs Laranja).
* **Componentes:** Tabuleiro 3×3 e 12 peças (6 azuis e 6 laranjas, cada cor com 2 pequenas, 2 médias e 2 grandes).
* **Status:** **100% Confirmado.**

---

## 2. Preparação
1. Todas as 12 peças começam fora do tabuleiro na reserva de cada jogador.
2. Tabuleiro 3×3 vazio.
3. Sorteio do primeiro jogador.

---

## 3. Dinâmica das Peças e Movimento
Em seu turno, o jogador deve realizar uma ação:
1. **Colocar Nova Peça:** Posicionar uma peça da sua reserva em uma casa vazia ou cobrindo uma peça menor existente.
2. **Mover Peça do Tabuleiro:** Deslocar uma peça própria visível para outra casa vazia ou cobrindo uma peça menor.
* **Hierarquia de Tamanhos:** Grande > Média > Pequena.
* Apenas a peça do topo de cada pilha determina a cor visível da casa.

---

## 4. Vitória Normal
* Um jogador vence quando consegue deixar 3 peças de sua cor visíveis em uma linha horizontal, vertical ou diagonal.

---

## 5. Regra de Derrota Imediata por Descoberta de Linha Adversária
* **Regra Confirmada:** Se ao levantar/mover uma peça do tabuleiro for revelada uma linha de 3 peças alinhadas do adversário que estavam cobertas, é declarada **derrota imediata** do jogador que fez o movimento (vitória do adversário).
* **Diretriz de Interface Obrigatória:**
  * No momento em que a peça é movida e a linha de 3 do adversário é revelada:
  1. Primeiro, realçar e destacar visualmente as 3 peças alinhadas do adversário no tabuleiro.
  2. Aguardar a animação/pausa de destaque (delay de percepção).
  3. Somente após essa exibição clara, abrir o modal de Fim de Jogo declarando o vencedor.
