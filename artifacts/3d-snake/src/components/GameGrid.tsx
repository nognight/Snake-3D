import { GRID_SIZE, CELL_SIZE } from '../game/types';

export function GameGrid() {
  const half = GRID_SIZE / 2;
  const size = GRID_SIZE * CELL_SIZE;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial
          color="#050d15"
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      <gridHelper
        args={[size, GRID_SIZE, '#0a2a1a', '#071a10']}
        position={[0, 0.01, 0]}
      />

      {[-half, half].map((pos, i) => (
        <group key={i}>
          <mesh position={[pos, 0.15, 0]}>
            <boxGeometry args={[0.08, 0.3, size]} />
            <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={1} transparent opacity={0.7} />
          </mesh>
          <mesh position={[0, 0.15, pos]}>
            <boxGeometry args={[size, 0.3, 0.08]} />
            <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={1} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}

      <mesh position={[-half, 0.01, 0]}>
        <boxGeometry args={[0.05, 0.01, size]} />
        <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={3} />
      </mesh>
      <mesh position={[half, 0.01, 0]}>
        <boxGeometry args={[0.05, 0.01, size]} />
        <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={3} />
      </mesh>
      <mesh position={[0, 0.01, -half]}>
        <boxGeometry args={[size, 0.01, 0.05]} />
        <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={3} />
      </mesh>
      <mesh position={[0, 0.01, half]}>
        <boxGeometry args={[size, 0.01, 0.05]} />
        <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={3} />
      </mesh>
    </group>
  );
}
