export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover';

export interface Position {
  x: number;
  z: number;
}

export interface GameState {
  snake: Position[];
  food: Position;
  direction: Direction;
  nextDirection: Direction;
  score: number;
  highScore: number;
  status: GameStatus;
  speed: number;
  level: number;
}

export const GRID_SIZE = 20;
export const CELL_SIZE = 1;
export const INITIAL_SPEED = 150;
export const SPEED_INCREMENT = 5;
export const LEVEL_THRESHOLD = 5;
