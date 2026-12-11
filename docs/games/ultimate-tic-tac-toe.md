# Especificação de Regras — Ultimate Tic Tac Toe

## 1. Identificação
* **Jogadores:** 2 (Jogador X e Jogador O).
* **Tipo:** Estratégia pura e abstrata.
* **Componentes:** Grade global 3×3 contendo 9 minitabuleiros 3×3 (total de 81 casas).
* **Status de Confirmação:** **100% Confirmado (Sem pendências).**

---

## 2. Preparação
1. Tabuleiro global 3×3 vazio.
2. Cada minitabuleiro possui 9 casas numeradas de 0 a 8.
3. Jogador X sempre começa.
4. O primeiro lance pode ser realizado em qualquer uma das 81 casas disponíveis.

---

## 3. Mecânica de Direcionamento Estrito
A posição relativa da casa escolhida no minitabuleiro define em qual minitabuleiro o próximo jogador deve jogar:
* Casa 0 (Superior Esquerda) -> Minitabuleiro 0 (Superior Esquerdo)
* Casa 1 (Superior Central) -> Minitabuleiro 1 (Superior Central)
* Casa 2 (Superior Direita) -> Minitabuleiro 2 (Superior Direito)
* Casa 3 (Meio Esquerda) -> Minitabuleiro 3 (Meio Esquerdo)
* Casa 4 (Centro) -> Minitabuleiro 4 (Centro)
* Casa 5 (Meio Direita) -> Minitabuleiro 5 (Meio Direito)
* Casa 6 (Inferior Esquerda) -> Minitabuleiro 6 (Inferior Esquerdo)
* Casa 7 (Inferior Central) -> Minitabuleiro 7 (Inferior Central)
* Casa 8 (Inferior Direita) -> Minitabuleiro 8 (Inferior Direito)

---

## 4. Vitória em Minitabuleiro
* Ocorre quando um jogador alinha 3 símbolos iguais (horizontal, vertical ou diagonal).
* O minitabuleiro é marcado como conquistado pelo jogador correspondente (`"X"` ou `"O"`).
* O minitabuleiro encerrado não recebe novas jogadas normais.
* Caso um minitabuleiro fique com as 9 casas ocupadas sem nenhum alinhamento, ele é marcado como empatado (`"D"` de draw/tie).

---

## 5. Regra de Minitabuleiro Indisponível (Free Move)
* Se o jogador for direcionado para um minitabuleiro que já foi conquistado ou que já está completamente cheio, ele ganha **escolha livre**.
* Pode jogar em qualquer casa vazia de qualquer minitabuleiro que ainda esteja aberto.

---

## 6. Vitória Geral e Empate
* **Vitória Geral:** Conquistar 3 minitabuleiros em linha na grade global 3×3 (horizontal, vertical ou diagonal).
* **Empate:** Todos os 9 minitabuleiros encerrados e nenhum jogador formou linha de 3 globais.

---

## 7. Modelo de Estado TypeScript
```typescript
export type CellMark = "X" | "O" | null;
export type MiniBoardWinner = "X" | "O" | "TIE" | null;

export interface UltimateTicTacToeState {
  // 9 minitabuleiros, cada um com 9 casas
  boards: CellMark[][]; 
  // Status de conquista de cada um dos 9 minitabuleiros
  miniBoardStatus: MiniBoardWinner[];
  // Índice do minitabuleiro ativo (0 a 8) ou null para livre escolha
  activeBoardIndex: number | null; 
  // Células globais vencedoras para realce visual
  winningLine: [number, number, number] | null; 
}
```
