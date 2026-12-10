import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createWorld, flip, revive, scoreOf, step } from '../engine/world';
import { createRenderer } from '../engine/render';
import { createFx, resetFx, updateFx, burst, floater } from '../engine/fx';
import { buzz } from '../engine/audio';
import { LANE_R, PHYSICS, SECTOR_RAD } from '../engine/constants';
import { C } from '../art/palette';

/**
 * Le canevas de « Saut d’orbite » : la boucle (requestAnimationFrame), l'entrée, le rendu. Le monde est une simulation
 * pure (engine/world.js) ; ce composant ne fait que l'avancer, le dessiner et traduire ses événements en sons, éclats
 * et vibrations.
 *
 *   mode="attract"  le jeu tourne seul (pilote automatique) derrière l'accueil
 *   mode="play"     la partie de l'élève, graine du serveur
 *
 * Un seul geste : toucher l'écran, cliquer, ou Espace / ↑ / ↓ — changer d'orbite. `statsRef` reçoit à chaque image ce
 * que l'affichage lit (sans re-rendre la page soixante fois par seconde), dont `lap` : le tour en cours (0 à 4) de la
 * planète que Zéro est en train de livrer.
 */
const GameCanvas = forwardRef(function GameCanvas({
  mode = 'play', seed, shipId, paused = false, reduced = false, audio, statsRef, onCrash, onFlip,
}, ref) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const fxRef = useRef(createFx());
  const rendererRef = useRef(null);
  const pausedRef = useRef(paused);
  const shipRef = useRef(shipId);
  const reducedRef = useRef(reduced);
  const crashRef = useRef(onCrash);
  const flipRef = useRef(onFlip);
  pausedRef.current = paused;
  shipRef.current = shipId;
  reducedRef.current = reduced;
  crashRef.current = onCrash;
  flipRef.current = onFlip;

  // Le monde : recréé quand la graine change (une nouvelle partie).
  useEffect(() => {
    worldRef.current = createWorld(seed ?? 1, { autopilot: mode === 'attract' });
    resetFx(fxRef.current);
  }, [seed, mode]);

  const doFlip = () => {
    const world = worldRef.current;
    if (mode !== 'play' || pausedRef.current || !world || !flip(world)) return;
    audio?.flip(world.lane);
    buzz(8);
    flipRef.current?.();
  };

  useImperativeHandle(ref, () => ({
    flip: doFlip,
    revive() {
      const world = worldRef.current;
      if (world && revive(world)) resetFx(fxRef.current);
    },
    result() {
      const world = worldRef.current;
      return world ? { score: scoreOf(world), stars: world.stars, nearMisses: world.nearMisses, bestCombo: world.bestCombo, sector: world.sector } : null;
    },
  }));

  // La boucle.
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const renderer = createRenderer(canvas);
    rendererRef.current = renderer;
    const fit = () => {
      const w = host.clientWidth || host.getBoundingClientRect().width;
      const h = host.clientHeight || host.getBoundingClientRect().height;
      renderer.resize(Math.max(1, w), Math.max(1, h), window.devicePixelRatio || 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    let crashedReported = false;
    let time = 0;
    let thrust = -1;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      const world = worldRef.current;
      if (!world) return;
      const fx = fxRef.current;
      const reducedNow = reducedRef.current;

      if (!pausedRef.current) {
        const events = step(world, dt);
        for (const e of events) handleEvent(e, world, fx, renderer, reducedNow);
        if (world.status === 'crashed') {
          if (mode === 'attract') {
            revive(world);
          } else if (!crashedReported) {
            crashedReported = true;
            crashRef.current?.({ score: scoreOf(world), stars: world.stars, nearMisses: world.nearMisses, bestCombo: world.bestCombo, sector: world.sector });
          }
        } else {
          crashedReported = false;
        }
        updateFx(fx, world, dt, { reduced: reducedNow });
      } else if (world.status === 'crashed') {
        // La chute fige la partie, pas les éclats : ils finissent de s'éteindre.
        updateFx(fx, world, dt, { reduced: reducedNow });
      }
      renderer.draw(world, fx, { shipId: shipRef.current, time, reduced: reducedNow });

      // Le souffle de la fusée : il monte avec la vitesse, se tait en pause.
      if (mode === 'play') {
        const level = pausedRef.current || world.status !== 'running' ? 0 : Math.round((0.3 + 0.7 * (world.omega / PHYSICS.omegaMax)) * 10) / 10;
        if (level !== thrust) {
          thrust = level;
          audio?.thrust(level);
        }
      }
      if (statsRef) {
        statsRef.current = {
          score: scoreOf(world),
          stars: world.stars,
          combo: world.combo,
          multiplier: world.multiplier,
          sector: world.sector,
          lap: Math.floor((world.theta % SECTOR_RAD) / (Math.PI * 2)),
          shield: world.shield,
          status: world.status,
        };
      }
    };

    function handleEvent(e, world, fx, r, reducedNow) {
      const [sx, sy] = r.project(world, world.theta, world.r);
      const R = r.radius;
      switch (e.type) {
        case 'star': {
          const [x, y] = r.project(world, world.theta, LANE_R[e.lane]);
          burst(fx, x, y, { count: 10, speed: R * 0.9, size: R * 0.05, sprite: 'gold', life: 0.45, reduced: reducedNow });
          floater(fx, x, y - R * 0.16, `+${e.points}`, C.ink);
          audio?.star(e.combo);
          break;
        }
        case 'multiplier':
          floater(fx, sx, sy - R * 0.34, `×${e.multiplier}`, C.plum, true);
          burst(fx, sx, sy - R * 0.1, { count: 12, speed: R * 0.9, size: R * 0.045, sprite: 'plum', life: 0.5, reduced: reducedNow });
          audio?.multiplier(e.multiplier);
          buzz(15);
          break;
        case 'near':
          floater(fx, sx, sy - R * 0.26, `+${e.points}`, '#0f7f84');
          burst(fx, sx, sy, { count: 6, speed: R * 1.4, size: R * 0.035, sprite: 'cyan', life: 0.3, reduced: reducedNow });
          audio?.near();
          break;
        case 'shield':
          burst(fx, sx, sy, { count: 12, speed: R * 0.8, size: R * 0.05, sprite: 'cyan', life: 0.5, reduced: reducedNow });
          audio?.shield();
          break;
        case 'shieldBreak':
          burst(fx, sx, sy, { count: 22, speed: R * 1.6, size: R * 0.06, sprite: 'cyan', life: 0.6, reduced: reducedNow });
          fx.shake = R * 0.05;
          fx.flash = 0.25;
          fx.flashColor = C.mint;
          audio?.shieldBreak();
          buzz([20, 30, 20]);
          break;
        case 'cometHop':
          audio?.comet();
          break;
        case 'sector':
          if (mode === 'play') {
            // Une planète livrée : des confettis autour d'elle.
            const [px, py] = r.project(world, world.theta + Math.PI, 0);
            for (const sprite of ['gold', 'red', 'cyan', 'plum']) burst(fx, px, py, { count: 10, speed: R * 1.3, size: R * 0.05, sprite, life: 0.9, reduced: reducedNow });
            fx.flash = 0.3;
            fx.flashColor = '#ffffff';
            audio?.sector();
          }
          break;
        case 'crash':
          if (mode === 'play') {
            burst(fx, sx, sy, { count: 22, speed: R * 1.5, size: R * 0.08, sprite: 'white', life: 0.8, reduced: reducedNow });
            burst(fx, sx, sy, { count: 14, speed: R * 1.1, size: R * 0.06, sprite: 'orange', life: 0.7, reduced: reducedNow });
            fx.shake = R * 0.09;
            fx.flash = 0.35;
            fx.flashColor = C.rose;
            audio?.crash();
            buzz([60, 40, 90]);
          }
          break;
        default:
      }
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      audio?.thrust(0);
    };
  }, [mode, audio, statsRef]);

  // Clavier : Espace / ↑ / ↓ / W / S. (Le toucher est sur l'hôte.)
  useEffect(() => {
    if (mode !== 'play') return undefined;
    const onKey = (e) => {
      if (e.repeat) return;
      if ([' ', 'Spacebar', 'ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(e.key)) {
        const tag = e.target?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        doFlip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 touch-none select-none"
      onPointerDown={(e) => {
        if (mode !== 'play' || e.button > 0) return;
        audio?.unlock();
        doFlip();
      }}
      data-madar-canvas={mode}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
});

export default GameCanvas;
