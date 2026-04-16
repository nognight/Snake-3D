import { useRef } from 'react';
import { Mesh } from 'three';
import { Position, CELL_SIZE } from '../game/types';

interface SnakeSegmentProps {
  position: Position;
  index: number;
  total: number;
  isHead: boolean;
}

export function SnakeSegment({ position, index, total, isHead }: SnakeSegmentProps) {
  const meshRef = useRef<Mesh>(null);
  const t = 1 - index / total;

  const color = isHead
    ? '#00ffaa'
    : `hsl(${150 - index * 2}, 100%, ${50 - index * 0.5}%)`;

  const emissive = isHead ? '#00ffaa' : '#004422';
  const emissiveIntensity = isHead ? 0.8 : 0.3 * t;

  const scale = isHead ? 0.88 : 0.78 - index * 0.002;

  return (
    <mesh
      ref={meshRef}
      position={[position.x * CELL_SIZE, isHead ? 0.44 : 0.4, position.z * CELL_SIZE]}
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
            <meshStandardMaterial color="#ffffff" emissive="#aaffff" emissiveIntensity={2} />
          </mesh>
          <mesh position={[-0.2, 0.1, 0.35]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#aaffff" emissiveIntensity={2} />
          </mesh>
        </>
      )}
    </mesh>
  );
}
