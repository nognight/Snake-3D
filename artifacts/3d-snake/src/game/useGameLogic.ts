import { useState, useCallback, useEffect } from 'react';
import { advance, createGame, steer } from './simulation';
import type { Direction } from './types';

export function useGameLogic() {
  // Only publish discrete changes to React. Meshes read fractional motion directly.
  const [game] = useState(() => createGame(Number(localStorage.getItem('snakeHighScore')) || 0));
  const [state, setState] = useState(game.state);

  const frame = useCallback((delta: number) => {
    const before = game.state;
    advance(game, delta);
    if (before === game.state) return;
    if (game.state.status === 'gameover') {
      localStorage.setItem('snakeHighScore', String(game.state.highScore));
    }
    setState(game.state);
  }, [game]);

  const start = useCallback(() => {
    Object.assign(game, createGame(game.state.highScore));
    game.state.status = 'playing';
    setState(game.state);
  }, [game]);

  const pause = useCallback(() => {
    const { status } = game.state;
    if (status !== 'playing' && status !== 'paused') return;
    game.heldArrows.clear();
    game.state = { ...game.state, status: status === 'playing' ? 'paused' : 'playing' };
    setState(game.state);
  }, [game]);

  const changeDirection = useCallback((dir: Direction) => {
    steer(game, dir);
  }, [game]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        if (e.repeat || game.state.status !== 'playing') return;
        game.heldArrows.set(e.key, game.playSeconds);
      }
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': e.preventDefault(); changeDirection('UP'); break;
        case 'ArrowDown': case 's': case 'S': e.preventDefault(); changeDirection('DOWN'); break;
        case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); changeDirection('LEFT'); break;
        case 'ArrowRight': case 'd': case 'D': e.preventDefault(); changeDirection('RIGHT'); break;
        case ' ': e.preventDefault();
          if (game.state.status === 'idle' || game.state.status === 'gameover') start();
          else pause();
          break;
        case 'Enter':
          if (game.state.status === 'idle' || game.state.status === 'gameover') start();
          break;
      }
    };
    const release = (e: KeyboardEvent) => game.heldArrows.delete(e.key);
    const reset = () => game.heldArrows.clear();
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', reset);
      reset();
    };
  }, [game, changeDirection, pause, start]);

  return { state, game, frame, start, pause, changeDirection };
}
