
export type Player = 'X' | 'O' | null;

export enum GameStatus {
  PLAYING = 'PLAYING',
  PLAYER_WINS = 'PLAYER_WINS',
  AI_WINS = 'AI_WINS',
  DRAW = 'DRAW',
  AI_THINKING = 'AI_THINKING'
}

export type GameMode = 'AI' | 'FRIEND';

export type Difficulty = 'Easy' | 'Medium' | 'Impossible';

export interface Score {
  player1: number;
  player2: number;
  draws: number;
}
