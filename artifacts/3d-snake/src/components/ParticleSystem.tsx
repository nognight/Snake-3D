import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, BufferGeometry, Float32BufferAttribute } from 'three';

interface Particle {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
  maxLife: number;
}

interface ParticleSystemProps {
  active: boolean;
  origin: [number, number, number];
}

export function ParticleSystem({ active, origin }: ParticleSystemProps) {
  const particles = useRef<Particle[]>([]);
  const pointsRef = useRef<Points>(null);
  const maxParticles = 200;

  const positions = useMemo(() => new Float32Array(maxParticles * 3), []);
  const colors = useMemo(() => new Float32Array(maxParticles * 3), []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    if (active) {
      for (let i = 0; i < 8; i++) {
        if (particles.current.length < maxParticles) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1 + Math.random() * 3;
          particles.current.push({
            x: origin[0], y: origin[1], z: origin[2],
            vx: Math.cos(angle) * speed * 0.5,
            vy: 2 + Math.random() * 3,
            vz: Math.sin(angle) * speed * 0.5,
            life: 0,
            maxLife: 0.5 + Math.random() * 0.5,
          });
        }
      }
    }

    let count = 0;
    particles.current = particles.current.filter(p => {
      p.life += delta;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.z += p.vz * delta;
      p.vy -= 5 * delta;

      const t = 1 - p.life / p.maxLife;

      if (count < maxParticles) {
        positions[count * 3] = p.x;
        positions[count * 3 + 1] = p.y;
        positions[count * 3 + 2] = p.z;

        colors[count * 3] = 1.0 * t;
        colors[count * 3 + 1] = (0.2 + 0.8 * t);
        colors[count * 3 + 2] = 0.3 * t;
        count++;
      }

      return p.life < p.maxLife;
    });

    for (let i = count; i < maxParticles; i++) {
      positions[i * 3] = 0; positions[i * 3 + 1] = -100; positions[i * 3 + 2] = 0;
    }

    const geo = pointsRef.current.geometry as BufferGeometry;
    const posAttr = geo.getAttribute('position');
    const colAttr = geo.getAttribute('color');
    if (posAttr) { (posAttr as any).set(positions); posAttr.needsUpdate = true; }
    if (colAttr) { (colAttr as any).set(colors); colAttr.needsUpdate = true; }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={maxParticles}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={maxParticles}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.15} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}
