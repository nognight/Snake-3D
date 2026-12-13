import {
  BOOST_HOLD_SECONDS, BOOST_MULTIPLIER,
  GRID_SIZE, INITIAL_LENGTH, INITIAL_SPEED, LEVEL_THRESHOLD,
  ROTATE_ANIMATION_DURATION, ROTATE_PROBABILITY, speedForLength,
  type Direction, type GameState, type Position,
} from './types.ts';

const directions: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];
const offsets: Record<Direction, Position> = {
  UP: { x: 0, z: -1 }, RIGHT: { x: 1, z: 0 },
  DOWN: { x: 0, z: 1 }, LEFT: { x: -1, z: 0 },
};
const quarter = Math.PI / 2;
const same = (a: Position, b: Position) => a.x === b.x && a.z === b.z;

function randomFood(snake: Position[]): Position {
  const half = GRID_SIZE / 2;
  let food: Position;
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE) - half,
      z: Math.floor(Math.random() * GRID_SIZE) - half,
    };
  } while (snake.some(segment => same(segment, food)));
  return food;
}

export function createGame(highScore: number) {
  const snake = Array.from({ length: INITIAL_LENGTH }, (_, i) => ({ x: 0 - i, z: 0 }));
  const state: GameState = {
    snake, highScore, food: randomFood(snake), direction: 'RIGHT', nextDirection: 'RIGHT',
    score: 0, status: 'idle', speed: INITIAL_SPEED, level: 1,
  };
  return {
    state, progress: 0, cameraAngle: 0, turns: 0, pendingTurns: 0, rotationMs: 0,
    playSeconds: 0, heldArrows: new Map<string, number>(),
  };
}

export type Game = ReturnType<typeof createGame>;

export function boardAngle(game: Game) {
  const t = game.rotationMs / ROTATE_ANIMATION_DURATION;
  return -quarter * (game.turns + t * t * (3 - 2 * t));
}

export function steer(game: Game, input: Direction) {
  const { state } = game;
  if (state.status !== 'playing') return;
  // Map screen input to the nearest grid axis, including partial turns and camera orbit.
  const turns = Math.round((game.cameraAngle - boardAngle(game)) / quarter);
  const nextDirection = directions[(directions.indexOf(input) + 4 - turns % 4) % 4];
  if (Math.abs(directions.indexOf(nextDirection) - directions.indexOf(state.direction)) === 2) return;
  game.state = { ...state, nextDirection };
}

// The head commits to its current edge. Buffered input applies at the next cell center.
export function segmentPosition(game: Game, index: number, out: Position) {
  const { snake, direction } = game.state;
  const from = snake[index];
  if (!from) {
    // Leave the extra tail segment in place as the snake stretches into food.
    Object.assign(out, snake[snake.length - 1]);
    return;
  }
  const to = snake[index - 1];
  const offset = offsets[direction];
  out.x = from.x + game.progress * (to ? to.x - from.x : offset.x);
  out.z = from.z + game.progress * (to ? to.z - from.z : offset.z);
}

function nextHead(state: GameState): Position {
  const { x, z } = state.snake[0];
  const offset = offsets[state.direction];
  return { x: x + offset.x, z: z + offset.z };
}

export function approachingFood(state: GameState) {
  return same(nextHead(state), state.food);
}

function step(game: Game) {
  const state = game.state;
  const head = nextHead(state);
  const half = GRID_SIZE / 2;
  const hitWall = head.x < -half || head.x >= half || head.z < -half || head.z >= half;
  if (hitWall || state.snake.some(segment => same(segment, head))) {
    game.state = { ...state, status: 'gameover' };
    return;
  }

  game.progress = 0;
  const snake = [head, ...state.snake];
  const ate = same(head, state.food);
  if (!ate) snake.pop();
  const full = snake.length === GRID_SIZE * GRID_SIZE;
  if (ate && Math.random() < ROTATE_PROBABILITY) game.pendingTurns++;
  const score = state.score + (ate ? 10 : 0);
  game.state = {
    ...state, snake, score, direction: state.nextDirection,
    status: full ? 'gameover' : 'playing',
    food: ate && !full ? randomFood(snake) : state.food,
    highScore: Math.max(score, state.highScore),
    level: 1 + Math.floor(score / (LEVEL_THRESHOLD * 10)),
    speed: speedForLength(snake.length),
  };
}

function rotate(game: Game, seconds: number) {
  if (!game.pendingTurns) return;
  game.rotationMs += seconds * 1000;
  while (game.pendingTurns && game.rotationMs >= ROTATE_ANIMATION_DURATION - 1e-8) {
    game.turns++;
    game.pendingTurns--;
    game.rotationMs = Math.max(0, game.rotationMs - ROTATE_ANIMATION_DURATION);
  }
  if (!game.pendingTurns) game.rotationMs = 0;
}

export function advance(game: Game, seconds: number) {
  // Each key must qualify independently. Overlapping holds never stack.
  let boostAt = Infinity;
  for (const start of game.heldArrows.values()) {
    boostAt = Math.min(boostAt, start + BOOST_HOLD_SECONDS);
  }
  // Split frames at both the boost threshold and each grid boundary.
  while (seconds > 0 && game.state.status === 'playing') {
    const boosted = game.playSeconds >= boostAt;
    const speed = game.state.speed * (boosted ? BOOST_MULTIPLIER : 1);
    const remaining = (1 - game.progress) / speed;
    const elapsed = Math.min(seconds, remaining, boosted ? Infinity : boostAt - game.playSeconds);
    game.playSeconds += elapsed;
    rotate(game, elapsed);
    game.cameraAngle += elapsed * 0.05;
    game.progress += elapsed * speed;
    seconds -= elapsed;
    if (game.progress >= 1 - 1e-10) {
      game.progress = 1;
      step(game);
    }
  }
  if (game.state.status === 'gameover') {
    game.heldArrows.clear();
    rotate(game, seconds);
  }
}
