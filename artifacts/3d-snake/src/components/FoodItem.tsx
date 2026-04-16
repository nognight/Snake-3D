import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Position, CELL_SIZE } from '../game/types';

interface FoodItemProps {
  position: Position;
}

export function FoodItem({ position }: FoodItemProps) {
  const meshRef = useRef<Mesh>(null);
  const glowRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 2;
      meshRef.current.rotation.x += delta * 1;
      meshRef.current.position.y = 0.4 + Math.sin(Date.now() * 0.003) * 0.15;
    }
    if (glowRef.current) {
      glowRef.current.position.y = 0.4 + Math.sin(Date.now() * 0.003) * 0.15;
      const s = 1 + Math.sin(Date.now() * 0.005) * 0.2;
      glowRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={[position.x * CELL_SIZE, 0, position.z * CELL_SIZE]}>
      <mesh ref={glowRef} position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#ff4488"
          emissive="#ff0066"
          emissiveIntensity={0.5}
          transparent
          opacity={0.15}
        />
      </mesh>
      <mesh ref={meshRef} position={[0, 0.4, 0]} castShadow>
        <dodecahedronGeometry args={[0.35]} />
        <meshStandardMaterial
          color="#ff2266"
          emissive="#ff0055"
          emissiveIntensity={1.5}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
      <pointLight
        position={[position.x * CELL_SIZE, 1, position.z * CELL_SIZE]}
        color="#ff2266"
        intensity={3}
        distance={4}
      />
    </group>
  );
}
