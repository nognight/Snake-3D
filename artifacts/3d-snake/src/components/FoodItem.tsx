import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Position, CELL_SIZE } from '../game/types';
import { Theme, themePalette } from '../theme';

interface FoodItemProps {
  position: Position;
  theme: Theme;
}

export function FoodItem({ position, theme }: FoodItemProps) {
  const meshRef = useRef<Mesh>(null);
  const glowRef = useRef<Mesh>(null);
  const colors = themePalette[theme];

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
          color={colors.foodGlow}
          emissive={colors.foodEmissive}
          emissiveIntensity={theme === 'dark' ? 0.5 : 0.2}
          transparent
          opacity={0.15}
        />
      </mesh>
      <mesh ref={meshRef} position={[0, 0.4, 0]} castShadow>
        <dodecahedronGeometry args={[0.35]} />
        <meshStandardMaterial
          color={colors.food}
          emissive={colors.foodEmissive}
          emissiveIntensity={theme === 'dark' ? 1.5 : 0.45}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
      <pointLight
        position={[position.x * CELL_SIZE, 1, position.z * CELL_SIZE]}
        color={colors.food}
        intensity={theme === 'dark' ? 3 : 0.8}
        distance={4}
      />
    </group>
  );
}
