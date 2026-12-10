import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { INPUT_KEYS, createExplorer, progressOf, resultOf, revive, scoreOf, step } from '../explorer/sim';
import { createExplorerRenderer } from '../explorer/render';
import { botInput } from '../explorer/bot';
import { buzz } from '../engine/audio';
import { C } from '../art/palette';

/** La hauteur réservée en bas aux commandes tactiles (px), quand elles sont affichées. */
const TOUCH_RESERVE = 150;

/**
 * Le canevas de « L’explorateur » : la boucle, le clavier, le rendu. Les commandes
 * tactiles (TouchControls) écrivent dans `touchRef` par la poignée impérative.
 *
 *   mode="attract"  un pilote automatique parcourt la sortie derrière la carte des sorties
 *   mode="play"     la partie de l'élève (la sortie choisie)
 *
 * Clavier, dans le sens de la sortie (de gauche à droite) : → ou D avance,
 * ← ou A recule, Espace / ↑ / W saute (garder appuyé saute plus haut). Une touche ne reste JAMAIS collée : relâcher
 * la relâche toujours (où que soit le focus), et la pause, la perte du focus ou l'onglet caché les relâchent toutes.
 */
const ExplorerCanvas = forwardRef(function ExplorerCanvas({
  mode = 'play', level = 1, paused = false, reduced = false, touch = false, audio, statsRef, onDeath, onWin,
}, ref) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const keys = useRef({ forward: false, back: false, jump: false });
  const touchInput = useRef({ forward: false, back: false, jump: false });
  const fxRef = useRef({ particles: [], floaters: [], shake: 0 });
  const live = useRef({});
  live.current = { paused, reduced, onDeath, onWin, touch };

  useEffect(() => {
    gameRef.current = createExplorer(level);
    fxRef.current = { particles: [], floaters: [], shake: 0 };
  }, [level, mode]);

  useImperativeHandle(ref, () => ({
    setTouch(part, down) { touchInput.current = { ...touchInput.current, [part]: down }; },
    revive() { if (gameRef.current) revive(gameRef.current); },
    result() { return gameRef.current ? resultOf(gameRef.current) : null; },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const renderer = createExplorerRenderer(canvas);
    const fit = () => {
      const rect = host.getBoundingClientRect();
      renderer.resize(Math.max(1, rect.width), Math.max(1, rect.height), window.devicePixelRatio || 1, live.current.touch ? TOUCH_RESERVE : 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    let time = 0;
    let reported = null;
    let stepAt = 0;
    let stepAlt = false;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      const g = gameRef.current;
      if (!g) return;
      const fx = fxRef.current;
      if (!live.current.paused) {
        const input = mode === 'attract' ? botInput(g) : {
          forward: keys.current.forward || touchInput.current.forward,
          back: keys.current.back || touchInput.current.back,
          jump: keys.current.jump || touchInput.current.jump,
        };
        for (const e of step(g, dt, input)) handle(e, fx);
        // Ses pas, quand il court au sol.
        if (mode === 'play' && g.status === 'running' && g.player.onGround && Math.abs(g.player.vx) > 1 && time - stepAt > 0.24) {
          stepAt = time;
          stepAlt = !stepAlt;
          audio?.step(stepAlt);
        }
        if (g.status === 'dead') {
          if (mode === 'attract') {
            revive(g);
          } else if (reported !== g.t) {
            reported = g.t;
            live.current.onDeath?.(resultOf(g), g.cause);
          }
        } else if (g.status === 'won' && mode === 'play' && reported !== 'won') {
          reported = 'won';
          live.current.onWin?.(resultOf(g));
        } else if (g.status === 'won' && mode === 'attract') {
          gameRef.current = createExplorer(g.n);
        }
      }
      for (const p of fx.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt; }
      fx.particles = fx.particles.filter((p) => p.life > 0);
      for (const f of fx.floaters) f.life -= dt;
      fx.floaters = fx.floaters.filter((f) => f.life > 0);
      fx.shake *= Math.pow(0.002, dt);
      renderer.draw(g, fx, { time, dt, reduced: live.current.reduced });
      if (statsRef) {
        statsRef.current = {
          score: scoreOf(g), crystals: g.collected, totalCrystals: g.totalCrystals, timeLeft: g.timeLeft,
          progress: progressOf(g), shield: g.player.shield, status: g.status, level: g.n, world: g.world,
        };
      }
    };

    function burst(fx, x, y, color, n = 10, star = false) {
      const count = live.current.reduced ? Math.ceil(n / 3) : n;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        fx.particles.push({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 - 3, life: 0.55, max: 0.55, color, star: star && i % 2 === 0 });
      }
    }

    const g0 = () => gameRef.current;

    function handle(e, fx) {
      const play = mode === 'play';
      switch (e.type) {
        case 'crystal':
          burst(fx, e.x, e.y, C.turq, 6, true);
          if (play) { fx.floaters.push({ x: e.x, y: e.y - 0.4, text: `+${e.points}`, color: '#0f7f84', life: 0.6, max: 0.6 }); audio?.pick(1 + (Math.floor(e.x) % 6)); }
          break;
        case 'block':
          burst(fx, e.x + 0.5, e.y, C.sun, 8, true);
          if (play) { fx.floaters.push({ x: e.x + 0.5, y: e.y - 0.6, text: `+${e.points}`, color: C.ink, life: 0.7, max: 0.7 }); audio?.bolt(1.3); audio?.pick(4); buzz(8); }
          break;
        case 'power':
          burst(fx, e.x + 0.5, e.y, C.turq, 14, true);
          if (play) { audio?.shield(); buzz(15); }
          break;
        case 'stomp':
          burst(fx, e.x, e.y, C.leaf, 10);
          if (play) { fx.floaters.push({ x: e.x, y: e.y - 0.6, text: `+${e.points}`, color: '#14703f', life: 0.7, max: 0.7 }); audio?.stomp(); buzz(12); }
          break;
        case 'jump':
          if (play) audio?.jump();
          break;
        case 'spring':
          if (play) { audio?.whoosh(1.5); audio?.jump(); buzz(10); }
          break;
        case 'bump':
          if (play) audio?.plank();
          break;
        case 'checkpoint':
          burst(fx, e.x + 0.5, e.y - 0.6, C.leaf, 10, true);
          if (play) { audio?.bell(1.2); fx.floaters.push({ x: e.x + 0.5, y: e.y - 1.9, text: '✓', color: '#14703f', life: 1, max: 1 }); }
          break;
        case 'shieldBreak':
          if (play) { audio?.shieldBreak(); buzz([20, 30, 20]); fx.shake = 8; }
          break;
        case 'death':
          burst(fx, e.x + 0.4, e.y + 0.4, C.rose, 16);
          if (play) { audio?.crash(); buzz([60, 40, 90]); fx.shake = 14; }
          break;
        case 'won':
          burst(fx, e.x ?? g0().player.x, (e.y ?? g0().player.y) - 1, C.sun, 24, true);
          if (play) { audio?.record(); buzz([20, 40, 20, 40, 60]); }
          break;
        default:
      }
    }

    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [mode, audio, statsRef, touch]);

  useEffect(() => {
    if (mode !== 'play') return undefined;
    // La sortie avance vers la DROITE de l'écran (INPUT_KEYS).
    const onDown = (e) => {
      const part = INPUT_KEYS[e.key];
      if (!part) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (tag === 'BUTTON' && e.key === ' ') return;
      e.preventDefault();
      keys.current = { ...keys.current, [part]: true };
    };
    // Relâcher relâche TOUJOURS, où que soit le focus : sinon Zéro courrait tout seul.
    const onUp = (e) => {
      const part = INPUT_KEYS[e.key];
      if (part) keys.current = { ...keys.current, [part]: false };
    };
    const clear = () => { keys.current = { forward: false, back: false, jump: false }; };
    const onHide = () => { if (document.hidden) clear(); };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [mode]);

  // En pause (ou sur une feuille), plus aucune touche n'est tenue : à la reprise, Zéro attend le geste de l'élève.
  useEffect(() => {
    if (paused) {
      keys.current = { forward: false, back: false, jump: false };
      touchInput.current = { forward: false, back: false, jump: false };
    }
  }, [paused]);

  return (
    <div ref={hostRef} className="absolute inset-0 touch-none select-none" data-madar-canvas={`explorer-${mode}`}>
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
});

export default ExplorerCanvas;
