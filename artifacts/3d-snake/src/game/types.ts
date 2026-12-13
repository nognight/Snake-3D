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
export const INITIAL_LENGTH = 3;
// Movement rates are in cells per second.
export const INITIAL_SPEED = 1;
export const MAX_SPEED = 2;
export const SPEED_PER_SEGMENT = 0.05;
export const BOOST_HOLD_SECONDS = 2;
export const BOOST_MULTIPLIER = 4;
export const LEVEL_THRESHOLD = 5;
export const ROTATE_PROBABILITY = 0.3;
export const ROTATE_ANIMATION_DURATION = 2000; // milliseconds

export function speedForLength(length: number) {
  const growth = Math.max(0, length - INITIAL_LENGTH);
  return Math.min(MAX_SPEED, INITIAL_SPEED + growth * SPEED_PER_SEGMENT);
}
