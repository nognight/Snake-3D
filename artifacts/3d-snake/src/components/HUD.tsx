import { useEffect, useRef } from 'react';
import { GameState, Direction } from '../game/types';
import { Theme, themePalette } from '../theme';

interface HUDProps {
  state: GameState;
  onStart: () => void;
  onPause: () => void;
  onDirection: (d: Direction) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function HUD({ state, onStart, onPause, onDirection, theme, onToggleTheme }: HUDProps) {
  const scoreRef = useRef<HTMLDivElement>(null);
  const prevScore = useRef(state.score);
  const colors = themePalette[theme];

  useEffect(() => {
    if (state.score !== prevScore.current && scoreRef.current) {
      scoreRef.current.classList.remove('score-animate');
      void scoreRef.current.offsetWidth;
      scoreRef.current.classList.add('score-animate');
      prevScore.current = state.score;
    }
  }, [state.score]);

  return (
    <>
      <div className="scanlines" />

      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 24px',
         background: colors.headerGradient,
         zIndex: 300,
        fontFamily: "'Orbitron', monospace",
      }}>
        <div style={{ display: 'flex', gap: 32 }}>
          <div>
            <div style={{ fontSize: 10, color: `${colors.boundary}80`, letterSpacing: 3, marginBottom: 2 }}>SCORE</div>
            <div ref={scoreRef} style={{ fontSize: 28, fontWeight: 900, color: colors.boundary, letterSpacing: 2 }}>
              {String(state.score).padStart(5, '0')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: `${colors.food}80`, letterSpacing: 3, marginBottom: 2 }}>BEST</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: colors.food, letterSpacing: 2 }}>
              {String(state.highScore).padStart(5, '0')}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: `${colors.point}80`, letterSpacing: 3, marginBottom: 2 }}>LEVEL</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: colors.point, letterSpacing: 2 }}>{state.level}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: `${colors.boundary}80`, letterSpacing: 3, marginBottom: 2 }}>LENGTH</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: colors.boundary, letterSpacing: 2 }}>{state.snake.length}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {state.status === 'playing' && (
            <button onClick={onPause} style={btnStyle(colors.point)}>
              ⏸ PAUSE <KeyHint>SPACE</KeyHint>
            </button>
          )}
          {state.status === 'paused' && (
            <button onClick={onPause} style={btnStyle(colors.boundary)}>▶ RESUME <KeyHint>SPACE</KeyHint></button>
          )}
          <button
            onClick={onToggleTheme}
            style={btnStyle(colors.boundary)}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? 'LIGHT MODE' : 'DARK MODE'}
          </button>
        </div>
      </div>

      {state.status === 'idle' && (
        <Overlay background={colors.overlay}>
          <div className="slide-in" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: colors.boundary, letterSpacing: 6, marginBottom: 8 }}
              className="glow-text">
              SNAKE 3D
            </div>
            <div style={{ fontSize: 14, color: `${colors.boundary}80`, letterSpacing: 4, marginBottom: 48 }}>
              NEURAL GRID EDITION
            </div>
            <button onClick={onStart} style={{ ...btnStyle(colors.boundary), fontSize: 18, padding: '16px 48px', letterSpacing: 4 }}>
              START GAME <KeyHint>SPACE</KeyHint>
            </button>
            <div style={{ marginTop: 48, color: colors.hint, fontSize: 12, letterSpacing: 2 }}>
              <div>WASD / ARROW KEYS — MOVE</div>
              <div style={{ marginTop: 8 }}>SPACE — START / PAUSE</div>
            </div>
          </div>
        </Overlay>
      )}

      {state.status === 'paused' && (
        <Overlay background={colors.overlay}>
          <div className="slide-in" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: colors.point, letterSpacing: 4, marginBottom: 32 }}>
              PAUSED
            </div>
            <button onClick={onPause} style={{ ...btnStyle(colors.point), fontSize: 18, padding: '14px 40px', letterSpacing: 4 }}>
              ▶ RESUME <KeyHint>SPACE</KeyHint>
            </button>
          </div>
        </Overlay>
      )}

      {state.status === 'gameover' && (
        <Overlay background={colors.overlay}>
          <div className="slide-in" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: colors.food, letterSpacing: 4, marginBottom: 8 }}>
              GAME OVER
            </div>
            <div style={{ fontSize: 14, color: `${colors.food}80`, letterSpacing: 3, marginBottom: 32 }}>
              SYSTEM FAILURE DETECTED
            </div>
            <div style={{ display: 'flex', gap: 48, justifyContent: 'center', marginBottom: 40 }}>
              <div>
                <div style={{ fontSize: 11, color: `${colors.text}80`, letterSpacing: 3, marginBottom: 4 }}>SCORE</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: colors.text }}>{state.score}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: `${colors.food}80`, letterSpacing: 3, marginBottom: 4 }}>BEST</div>
                <div style={{ fontSize: 40, fontWeight: 900, color: colors.food }}>{state.highScore}</div>
              </div>
            </div>
            <button onClick={onStart} style={{ ...btnStyle(colors.food), fontSize: 18, padding: '14px 40px', letterSpacing: 4 }}>
              RETRY <KeyHint>SPACE</KeyHint>
            </button>
          </div>
        </Overlay>
      )}

      <MobileControls onDirection={onDirection} status={state.status} onStart={onStart} onPause={onPause} theme={theme} />
    </>
  );
}

function Overlay({ children, background }: { children: React.ReactNode; background: string }) {
  return (
    <div className="fade-in" style={{
      position: 'fixed', inset: 0, zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
       background,
      backdropFilter: 'blur(4px)',
    }}>
      {children}
    </div>
  );
}

function btnStyle(color: string) {
  return {
    background: 'transparent',
    border: `2px solid ${color}`,
    color: color,
    fontFamily: "'Orbitron', monospace",
    fontWeight: 700,
    letterSpacing: 3,
    padding: '10px 24px',
    cursor: 'pointer',
    fontSize: 13,
    transition: 'all 0.2s',
    boxShadow: `0 0 20px ${color}40`,
  } as React.CSSProperties;
}

function MobileControls({ onDirection, status, onStart, onPause, theme }: {
  onDirection: (d: Direction) => void;
  status: GameState['status'];
  onStart: () => void;
  onPause: () => void;
  theme: Theme;
}) {
  const colors = themePalette[theme];

  return (
    <div style={{
      position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      zIndex: 150, display: 'grid', gridTemplateColumns: '60px 60px 60px',
      gridTemplateRows: '60px 60px', gap: 4,
      opacity: 0.8,
    }}>
      <div />
      <DPadBtn label="▲" keyText="W / ↑" onClick={() => onDirection('UP')} color={colors.boundary} theme={theme} />
      <div />
      <DPadBtn label="◀" keyText="A / ←" onClick={() => onDirection('LEFT')} color={colors.boundary} theme={theme} />
      <DPadBtn label="●" onClick={() => {
        if (status === 'idle' || status === 'gameover') onStart();
        else onPause();
      }} color={colors.boundary} keyText="SPACE" theme={theme} />
      <DPadBtn label="▶" keyText="D / →" onClick={() => onDirection('RIGHT')} color={colors.boundary} theme={theme} />
      <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'center' }}>
        <DPadBtn label="▼" keyText="S / ↓" onClick={() => onDirection('DOWN')} color={colors.boundary} theme={theme} />
      </div>
    </div>
  );
}

function DPadBtn({ label, keyText, onClick, color, theme }: {
  label: string;
  keyText?: string;
  onClick: () => void;
  color: string;
  theme: Theme;
}) {
  const colors = themePalette[theme];

  return (
    <button
      onPointerDown={(e) => { e.preventDefault(); onClick(); }}
      aria-label={keyText ? `${label} ${keyText}` : label}
      style={{
         background: colors.dpadSurface,
        border: `1px solid ${color}60`,
        color,
        borderRadius: 8,
         fontSize: keyText ? 16 : 20,
        cursor: 'pointer',
         display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        width: 60, height: 60,
        boxShadow: `0 0 10px ${color}20`,
        touchAction: 'none',
      }}
    >
      {label}
      {keyText && <span style={{ fontSize: 8, letterSpacing: 0.5, marginTop: 3, opacity: 0.75 }}>{keyText}</span>}
    </button>
  );
}

function KeyHint({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      display: 'inline-block',
      marginLeft: 8,
      padding: '2px 5px',
      border: '1px solid currentColor',
      borderRadius: 3,
      fontSize: 9,
      letterSpacing: 1,
      verticalAlign: 'middle',
      opacity: 0.75,
    }}>
      {children}
    </span>
  );
}
