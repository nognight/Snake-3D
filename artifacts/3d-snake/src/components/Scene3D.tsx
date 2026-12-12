import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Group, Vector3 } from 'three';
import { approachingFood, boardAngle, segmentPosition, type Game } from '../game/simulation';
import { GameState } from '../game/types';
import { SnakeSegment } from './SnakeSegment';
import { FoodItem } from './FoodItem';
import { GameGrid } from './GameGrid';
import { ParticleSystem } from './ParticleSystem';
import { Theme, themePalette } from '../theme';

interface Scene3DProps {
  gameState: GameState;
  game: Game;
  frame: (delta: number) => void;
  ateFood: boolean;
  theme: Theme;
}

export function Scene3D({ game, frame, gameState, ateFood, theme }: Scene3DProps) {
  const { camera } = useThree();
  const colors = themePalette[theme];
  const sceneGroup = useRef<Group>(null);
  const head = useMemo(() => new Vector3(), []);

  // Fiber drives this from requestAnimationFrame. Advance before the segment callbacks.
  useFrame((_, delta) => {
    frame(delta);
    const cam = camera as PerspectiveCamera;
    const angle = boardAngle(game);
    if (sceneGroup.current) sceneGroup.current.rotation.y = angle;

    segmentPosition(game, 0, head);
    const targetX = (head.x * Math.cos(angle) + head.z * Math.sin(angle)) * 0.3;
    const targetZ = (head.z * Math.cos(angle) - head.x * Math.sin(angle)) * 0.3;
    const idealX = Math.sin(game.cameraAngle) * 22;
    const idealZ = Math.cos(game.cameraAngle) * 22;
    cam.position.x = MathUtils.damp(cam.position.x, idealX + targetX, 1.2, delta);
    cam.position.z = MathUtils.damp(cam.position.z, idealZ + targetZ, 1.2, delta);
    cam.position.y = 18;
    cam.lookAt(targetX, 0, targetZ);
  }, -1);

  const segmentCount = gameState.snake.length + Number(approachingFood(gameState));
  const foodOrigin: [number, number, number] = useMemo(
    () => [gameState.food.x, 0.4, gameState.food.z],
    [gameState.food]
  );

  return (
    <>
      <fog attach="fog" args={[colors.fog, 20, 50]} />
      <ambientLight intensity={theme === 'dark' ? 0.3 : 0.65} color={colors.ambient} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={theme === 'dark' ? 0.8 : 1.1}
        color={colors.directional}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[0, 10, 0]} intensity={theme === 'dark' ? 1 : 0.45} color={colors.point} distance={30} />

      <group ref={sceneGroup}>
        <GameGrid theme={theme} />

        {Array.from({ length: segmentCount }, (_, i) => (
          <SnakeSegment
            key={i}
            game={game}
            index={i}
            total={segmentCount}
            isHead={i === 0}
            theme={theme}
          />
        ))}

        <FoodItem position={gameState.food} theme={theme} />

        <ParticleSystem active={ateFood} origin={foodOrigin} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color={colors.ground} roughness={1} />
        </mesh>
      </group>
    </>
  );
}
