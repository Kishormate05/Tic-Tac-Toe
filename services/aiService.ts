
import { Player } from '../types';

/**
 * Checks if a player has won the game.
 */
export const checkWinner = (board: Player[]): Player | 'DRAW' | null => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (!board.includes(null)) return 'DRAW';
  return null;
};

/**
 * Minimax evaluation function.
 */
const evaluate = (board: Player[]): number => {
  const winner = checkWinner(board);
  if (winner === 'O') return 10; // AI Wins
  if (winner === 'X') return -10; // Player Wins
  return 0;
};

/**
 * The core Minimax algorithm.
 */
const minimax = (board: Player[], depth: number, isMax: boolean): number => {
  const score = evaluate(board);

  if (score === 10) return score - depth;
  if (score === -10) return score + depth;
  if (!board.includes(null)) return 0;

  if (isMax) {
    let best = -1000;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = 1000;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = null;
      }
    }
    return best;
  }
};

/**
 * Finds the best move for the AI using Minimax.
 */
export const findBestMove = (board: Player[], difficulty: string): number => {
  // Add some randomness for lower difficulties
  if (difficulty === 'Easy' && Math.random() < 0.7) {
    const availableMoves = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  if (difficulty === 'Medium' && Math.random() < 0.3) {
    const availableMoves = board.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  let bestVal = -1000;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = 'O';
      const moveVal = minimax(board, 0, false);
      board[i] = null;

      if (moveVal > bestVal) {
        bestMove = i;
        bestVal = moveVal;
      }
    }
  }

  return bestMove;
};
