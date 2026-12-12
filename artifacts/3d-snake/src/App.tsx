import { useState, useRef, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameLogic } from './game/useGameLogic';
import { Scene3D } from './components/Scene3D';
import { HUD } from './components/HUD';
import { Theme, themePalette } from './theme';
import './index.css';

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(_: Error, __: ErrorInfo) {}
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function GameApp({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const { state, game, frame, start, pause, changeDirection } = useGameLogic();
  const [ateFood, setAteFood] = useState(false);
  const prevScore = useRef(state.score);
  const colors = themePalette[theme];

  useEffect(() => {
    if (state.score > prevScore.current) {
      setAteFood(true);
      const t = setTimeout(() => setAteFood(false), 400);
      prevScore.current = state.score;
      return () => clearTimeout(t);
    }
    prevScore.current = state.score;
    return undefined;
  }, [state.score]);

  return (
    <div style={{ width: '100vw', height: '100vh', background: colors.background, overflow: 'hidden' }}>
      <Canvas
        shadows
        camera={{ position: [0, 18, 22], fov: 50, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }}
        style={{ width: '100%', height: '100%' }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
        }}
      >
        <Scene3D game={game} frame={frame} gameState={state} ateFood={ateFood} theme={theme} />
      </Canvas>

      <HUD
        state={state}
        onStart={start}
        onPause={pause}
        onDirection={changeDirection}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />
    </div>
  );
}

function WebGLFallback({ theme }: { theme: Theme }) {
  const colors = themePalette[theme];

  return (
    <div style={{
      width: '100vw', height: '100vh', background: colors.background,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', color: colors.boundary, fontFamily: 'monospace',
      textAlign: 'center', padding: 24,
    }}>
      <div style={{ fontSize: 48, marginBottom: 24 }}>⚠️</div>
      <div style={{ fontSize: 20, marginBottom: 12 }}>WebGL not available</div>
      <div style={{ fontSize: 14, color: colors.hint, maxWidth: 360 }}>
        Your browser or device does not support WebGL, which is required for 3D graphics.
        Please try a modern browser with hardware acceleration enabled.
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (
    localStorage.getItem('snakeTheme') === 'light' ? 'light' : 'dark'
  ));

  useEffect(() => {
    localStorage.setItem('snakeTheme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <WebGLErrorBoundary fallback={<WebGLFallback theme={theme} />}>
      <GameApp
        theme={theme}
        onToggleTheme={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
      />
    </WebGLErrorBoundary>
  );
}
