import { useRef } from 'react';
import { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { segmentPosition, type Game } from '../game/simulation';
import { CELL_SIZE } from '../game/types';
import { Theme, themePalette } from '../theme';

interface SnakeSegmentProps {
  game: Game;
  index: number;
  total: number;
  isHead: boolean;
  theme: Theme;
}

export function SnakeSegment({ game, index, total, isHead, theme }: SnakeSegmentProps) {
  const meshRef = useRef<Mesh>(null);
  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    segmentPosition(game, index, mesh.position);
    mesh.position.x *= CELL_SIZE;
    mesh.position.z *= CELL_SIZE;
    mesh.position.y = isHead ? 0.44 : 0.4;
  });
  const t = 1 - index / total;
  const colors = themePalette[theme];

  const color = isHead
    ? colors.snakeHead
    : theme === 'dark'
      ? `hsl(${150 - index * 2}, 100%, ${50 - index * 0.5}%)`
      : `hsl(${150 - index * 2}, 65%, ${38 - index * 0.3}%)`;

  const emissive = isHead ? colors.snakeEmissive : colors.boundaryDim;
  const emissiveIntensity = isHead ? (theme === 'dark' ? 0.8 : 0.2) : (theme === 'dark' ? 0.3 : 0.08) * t;

  const scale = isHead ? 0.88 : 0.78 - index * 0.002;

  return (
    <mesh
      ref={meshRef}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[scale, scale, scale]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.2}
        metalness={0.7}
      />
      {isHead && (
        <>
          <mesh position={[0.2, 0.1, 0.35]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={colors.eye} emissive={colors.eyeEmissive} emissiveIntensity={theme === 'dark' ? 2 : 0.4} />
          </mesh>
          <mesh position={[-0.2, 0.1, 0.35]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={colors.eye} emissive={colors.eyeEmissive} emissiveIntensity={theme === 'dark' ? 2 : 0.4} />
          </mesh>
        </>
      )}
    </mesh>
  );
}
