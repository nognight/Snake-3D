import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, boardAngle, createGame, segmentPosition, steer } from '../src/game/simulation.ts';
import { speedForLength } from '../src/game/types.ts';

function playing() {
  const game = createGame(0);
  game.state.status = 'playing';
  game.state.food = { x: -8, z: -8 };
  return game;
}

function position(game, index = 0) {
  const point = {};
  segmentPosition(game, index, point);
  return point;
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
}

test('grid and interpolated positions agree across frame rates', () => {
  for (const fps of [15, 30, 60, 120, 144]) {
    const game = playing();
    for (let i = 1; i <= 4 * fps; i++) {
      advance(game, 1 / fps);
      close(position(game).x, i / fps);
      close(position(game, 2).x, i / fps - 2);
      assert.equal(game.state.snake[0].x, Math.floor(i / fps));
    }
  }
});

test('turns wait for a cell boundary and reversals are ignored', () => {
  const game = playing();
  advance(game, 0.4);
  steer(game, 'UP');
  steer(game, 'LEFT');
  advance(game, 1.1);
  assert.equal(position(game).x, 1);
  close(position(game).z, -0.5);
  close(position(game, 1).x, 0.5);
  assert.equal(position(game, 1).z, 0);
});

test('length caps speed at two cells per second', () => {
  assert.equal(speedForLength(3), 1);
  assert.equal(speedForLength(13), 1.5);
  assert.equal(speedForLength(23), 2);
  assert.equal(speedForLength(300), 2);
});

test('a long frame applies the new speed only after eating and skips rotation at 30%', t => {
  const game = playing();
  game.state.food = { x: 1, z: 0 };
  t.mock.method(Math, 'random', () => 0.30);
  advance(game, 1.5);
  assert.equal(game.state.score, 10);
  assert.equal(game.state.snake.length, 4);
  close(position(game).x, 1.525);
  assert.equal(game.pendingTurns, 0);
  close(boardAngle(game), 0);
  steer(game, 'UP');
  assert.equal(game.state.nextDirection, 'UP');
});

test('a successful roll rotates for two seconds while moving and respects pause', t => {
  const game = playing();
  game.state.food = { x: 1, z: 0 };
  t.mock.method(Math, 'random', () => 0.299);
  advance(game, 2);
  close(boardAngle(game), -Math.PI / 4);
  close(position(game).x, 2.05);
  game.state.status = 'paused';
  advance(game, 4);
  close(boardAngle(game), -Math.PI / 4);
  close(position(game).x, 2.05);
  game.state.status = 'playing';
  advance(game, 0.999);
  assert.equal(game.turns, 0);
  advance(game, 0.001);
  assert.equal(game.turns, 1);
  close(boardAngle(game), -Math.PI / 2);
  steer(game, 'RIGHT');
  assert.equal(game.state.nextDirection, 'UP');
});

test('consecutive rotations each take a full two seconds', () => {
  const game = playing();
  game.pendingTurns = 2;
  advance(game, 3);
  close(boardAngle(game), -3 * Math.PI / 4);
  advance(game, 1);
  close(boardAngle(game), -Math.PI);
  assert.equal(game.pendingTurns, 0);
});

test('large deltas cannot skip wall or body collisions', () => {
  const wall = playing();
  advance(wall, 12);
  assert.equal(wall.state.status, 'gameover');
  assert.equal(wall.state.snake[0].x, 9);
  const body = playing();
  body.state.snake.push({ x: -2, z: 1 }, { x: -1, z: 1 }, { x: 0, z: 1 });
  body.state.direction = 'DOWN';
  advance(body, 3);
  assert.equal(body.state.status, 'gameover');
});

test('arrow boost starts after two seconds and ends on release', () => {
  for (const fps of [15, 60, 144]) {
    const game = playing();
    game.heldArrows.set('ArrowRight', game.playSeconds);
    for (let i = 0; i < 2 * fps; i++) advance(game, 1 / fps);
    close(position(game).x, 2);
    advance(game, 0.5);
    close(position(game).x, 4);
    game.heldArrows.delete('ArrowRight');
    advance(game, 0.5);
    close(position(game).x, 4.5);
  }
});

test('boost scales with growth, preserves rotation timing and checks each cell', t => {
  const game = playing();
  t.mock.method(Math, 'random', () => 0.2);
  game.state.food = { x: 3, z: 0 };
  game.heldArrows.set('ArrowRight', 0);
  advance(game, 2.75);
  close(position(game).x, 3 + 0.5 * 4 * 1.05);
  close(game.rotationMs, 500);
  assert.equal(game.state.score, 10);
  advance(game, 2);
  assert.equal(game.state.status, 'gameover');
  assert.equal(game.heldArrows.size, 0);
});

test('overlapping arrow holds have independent timers and never stack', () => {
  const game = playing();
  game.heldArrows.set('ArrowRight', 0);
  advance(game, 0.5);
  game.heldArrows.set('ArrowUp', game.playSeconds);
  advance(game, 1.75);
  close(position(game).x, 3);
  game.heldArrows.delete('ArrowRight');
  advance(game, 0.5);
  close(position(game).x, 4.25);
  const simultaneous = playing();
  simultaneous.heldArrows.set('ArrowRight', 0);
  simultaneous.heldArrows.set('ArrowUp', 0);
  advance(simultaneous, 2.5);
  close(position(simultaneous).x, 4);
});
