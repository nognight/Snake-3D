import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { GameState } from '../game/types';
import { SnakeSegment } from './SnakeSegment';
import { FoodItem } from './FoodItem';
import { GameGrid } from './GameGrid';
import { ParticleSystem } from './ParticleSystem';

interface Scene3DProps {
  gameState: GameState;
  ateFood: boolean;
}

export function Scene3D({ gameState, ateFood }: Scene3DProps) {
  const { camera } = useThree();
  const camAngle = useRef(0);

  useFrame((_, delta) => {
    const cam = camera as PerspectiveCamera;
    const head = gameState.snake[0];

    const targetX = head.x * 0.3;
    const targetZ = head.z * 0.3;

    if (gameState.status === 'playing') {
      camAngle.current += delta * 0.05;
    }

    const r = 22;
    const idealX = Math.sin(camAngle.current) * r;
    const idealZ = Math.cos(camAngle.current) * r;

    cam.position.x += (idealX + targetX - cam.position.x) * 0.02;
    cam.position.z += (idealZ + targetZ - cam.position.z) * 0.02;
    cam.position.y = 18;
    cam.lookAt(targetX, 0, targetZ);
  });

  const foodOrigin: [number, number, number] = useMemo(
    () => [gameState.food.x, 0.4, gameState.food.z],
    [gameState.food]
  );

  return (
    <>
      <fog attach="fog" args={['#060a10', 20, 50]} />
      <ambientLight intensity={0.3} color="#004422" />
      <directionalLight
        position={[10, 20, 10]}
        intensity={0.8}
        color="#aaffcc"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[0, 10, 0]} intensity={1} color="#00ff88" distance={30} />

      <GameGrid />

      {gameState.snake.map((seg, i) => (
        <SnakeSegment
          key={i}
          position={seg}
          index={i}
          total={gameState.snake.length}
          isHead={i === 0}
        />
      ))}

      <FoodItem position={gameState.food} />

      <ParticleSystem active={ateFood} origin={foodOrigin} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#020508" roughness={1} />
      </mesh>
    </>
  );
}
