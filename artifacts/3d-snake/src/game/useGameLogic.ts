import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Direction,
  GameState,
  GameStatus,
  Position,
  GRID_SIZE,
  INITIAL_SPEED,
  SPEED_INCREMENT,
  LEVEL_THRESHOLD,
} from './types';

function randomFood(snake: Position[]): Position {
  let pos: Position;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE) - Math.floor(GRID_SIZE / 2),
      z: Math.floor(Math.random() * GRID_SIZE) - Math.floor(GRID_SIZE / 2),
    };
  } while (snake.some(s => s.x === pos.x && s.z === pos.z));
  return pos;
}

function getInitialState(): GameState {
  const snake: Position[] = [
    { x: 0, z: 0 },
    { x: -1, z: 0 },
    { x: -2, z: 0 },
  ];
  const highScore = parseInt(localStorage.getItem('snakeHighScore') || '0', 10);
  return {
    snake,
    food: randomFood(snake),
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    score: 0,
    highScore,
    status: 'idle',
    speed: INITIAL_SPEED,
    level: 1,
  };
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT',
};

const SCREEN_TO_WORLD_DIRECTION: Record<number, Record<Direction, Direction>> = {
  0: { UP: 'UP', RIGHT: 'RIGHT', DOWN: 'DOWN', LEFT: 'LEFT' },
  1: { UP: 'LEFT', RIGHT: 'UP', DOWN: 'RIGHT', LEFT: 'DOWN' },
  2: { UP: 'DOWN', RIGHT: 'LEFT', DOWN: 'UP', LEFT: 'RIGHT' },
  3: { UP: 'RIGHT', RIGHT: 'DOWN', DOWN: 'LEFT', LEFT: 'UP' },
};

export function useGameLogic() {
  const [state, setState] = useState<GameState>(getInitialState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  const move = useCallback(() => {
    setState(prev => {
      if (prev.status !== 'playing') return prev;

      const dir = prev.nextDirection;
      const head = prev.snake[0];
      let newHead: Position;

      switch (dir) {
        case 'UP': newHead = { x: head.x, z: head.z - 1 }; break;
        case 'DOWN': newHead = { x: head.x, z: head.z + 1 }; break;
        case 'LEFT': newHead = { x: head.x - 1, z: head.z }; break;
        case 'RIGHT': newHead = { x: head.x + 1, z: head.z }; break;
      }

      const half = Math.floor(GRID_SIZE / 2);
      const hitWall =
        newHead.x < -half || newHead.x >= half ||
        newHead.z < -half || newHead.z >= half;
      const hitSelf = prev.snake.some(s => s.x === newHead.x && s.z === newHead.z);

      if (hitWall || hitSelf) {
        const highScore = Math.max(prev.score, prev.highScore);
        localStorage.setItem('snakeHighScore', String(highScore));
        return { ...prev, status: 'gameover', highScore, direction: dir };
      }

      const ateFood = newHead.x === prev.food.x && newHead.z === prev.food.z;
      const newSnake = [newHead, ...prev.snake];
      if (!ateFood) newSnake.pop();

      const newScore = ateFood ? prev.score + 10 : prev.score;
      const newLevel = Math.floor(newScore / (LEVEL_THRESHOLD * 10)) + 1;
      const newSpeed = Math.max(60, INITIAL_SPEED - (newLevel - 1) * SPEED_INCREMENT * 3);
      const newFood = ateFood ? randomFood(newSnake) : prev.food;
      const highScore = Math.max(newScore, prev.highScore);

      return {
        ...prev,
        snake: newSnake,
        food: newFood,
        direction: dir,
        nextDirection: dir,
        score: newScore,
        highScore,
        level: newLevel,
        speed: newSpeed,
      };
    });
  }, []);

  const startTick = useCallback((speed: number) => {
    clearTick();
    tickRef.current = setInterval(move, speed);
  }, [clearTick, move]);

  useEffect(() => {
    if (state.status === 'playing') {
      startTick(state.speed);
    } else {
      clearTick();
    }
    return clearTick;
  }, [state.status, state.speed, startTick, clearTick]);

  const start = useCallback(() => {
    setState(prev => ({ ...getInitialState(), highScore: prev.highScore, status: 'playing' }));
  }, []);

  const pause = useCallback(() => {
    setState(prev => ({
      ...prev,
      status: prev.status === 'playing' ? 'paused' : 'playing',
    }));
  }, []);

  const changeDirection = useCallback((dir: Direction) => {
    setState(prev => {
      if (prev.status !== 'playing') return prev;
      const clockwiseTurns = Math.floor(prev.score / 10) % 4;
      const worldDirection = SCREEN_TO_WORLD_DIRECTION[clockwiseTurns][dir];
      if (OPPOSITE[worldDirection] === prev.direction) return prev;
      return { ...prev, nextDirection: worldDirection };
    });
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': e.preventDefault(); changeDirection('UP'); break;
        case 'ArrowDown': case 's': case 'S': e.preventDefault(); changeDirection('DOWN'); break;
        case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); changeDirection('LEFT'); break;
        case 'ArrowRight': case 'd': case 'D': e.preventDefault(); changeDirection('RIGHT'); break;
        case ' ': e.preventDefault();
          if (stateRef.current.status === 'idle' || stateRef.current.status === 'gameover') start();
          else pause();
          break;
        case 'Enter':
          if (stateRef.current.status === 'idle' || stateRef.current.status === 'gameover') start();
          break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [changeDirection, pause, start]);

  return { state, start, pause, changeDirection };
}
