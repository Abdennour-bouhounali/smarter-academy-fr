/**
 * THE SCENE FAMILY « well » (THINKING_LAB.md « Voiced challenges ») — something climbs out of a well: it goes up by day
 * and slides back by night. Settings (`voiced.scene.props`): depth, up, down, in metres. The well always spans the same
 * height of the stage; its ruler has one tick per metre.
 *
 *   do('reset', { day = 1, height = 0, label? })   back to a morning (label: other words on the clock, « Un matin »)
 *   do('climb') · do('slide')                        a day passes · a night passes (each resolves when it is over)
 *   do('mark', { what: 'depth' | 'data', on })       the rim pulses · the three data shine
 *   do('data', { n })                                the first n data chips are shown (the rim, the day, the night)
 *   act('run')                                       every day passes until it is out; the mornings are listed
 *   act('pick', { answer, low, high, right })        he touches a height on the ruler; the world tries HIS choice
 * The search's sandbox (`voiced.search.sandbox`: { days, title, done }) lets him play the first days himself, no more:
 * enough to understand, not enough to count to the end.
 */
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';

const TOP = 190;
const BOTTOM = 670;
const M = ' m';

export const Scene = forwardRef(function WellScene({ props, sandbox, say, hush, fx }, ref) {
  const depth = Number(props.depth);
  const up = Number(props.up ?? 3);
  const down = Number(props.down ?? 2);
  const ppm = (BOTTOM - TOP) / depth;
  const Y = (h) => BOTTOM - h * ppm;

  /** The truth of the simulation (read by the animations), and what is drawn. */
  const sim = useRef({ day: 1, h: 0, out: false, speed: 1, gen: 0, busy: false, picking: null });
  const [v, setV] = useState({ day: 1, h: 0, phase: 'matin', label: null, night: false, out: false, ms: 0, ghosts: [], flash: null, marks: {}, data: 0, pick: false, busy: false });
  const patch = (p) => setV((old) => ({ ...old, ...p }));
  /** `fast`: an action replayed for a student who comes back — its end state at once, nothing animated. */
  const sleep = (ms) => (sim.current.fast ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
  const quick = async (run) => {
    sim.current.fast = true;
    try {
      await run();
    } finally {
      sim.current.fast = false;
    }
  };

  const reset = useCallback(({ day = 1, height = 0, label = null } = {}) => {
    const s = sim.current;
    s.gen += 1;
    Object.assign(s, { day: Number(day), h: Number(height), out: false, speed: 1, busy: false });
    patch({ day: s.day, h: s.h, phase: 'matin', label, night: false, out: false, ms: 0, ghosts: [], flash: null, busy: false });
    return Promise.resolve();
  }, []);

  const climb = useCallback(async () => {
    const s = sim.current;
    const { gen } = s;
    const to = Math.min(depth, s.h + up);
    patch({ phase: 'journée', label: null, flash: { text: `+${up}${M}`, color: '#1c9457', h: s.h, key: Math.random() }, h: to, ms: 1250 * s.speed });
    fx('up');
    s.h = to;
    await sleep(1400 * s.speed);
    if (gen !== s.gen) return;
    if (to >= depth) {
      s.out = true;
      patch({ out: true, phase: 'dehors !', ms: 700 });
      fx('win');
      await sleep(900);
    } else patch({ phase: 'soir' });
  }, [depth, up, fx]);

  const slide = useCallback(async () => {
    const s = sim.current;
    const { gen } = s;
    patch({ night: true, phase: 'nuit' });
    await sleep(550 * s.speed);
    if (gen !== s.gen) return;
    const to = s.h - down;
    patch({ flash: { text: `−${down}${M}`, color: '#c9447f', h: s.h, key: Math.random() }, h: to, ms: 850 * s.speed });
    fx('down');
    s.h = to;
    await sleep(1050 * s.speed);
    if (gen !== s.gen) return;
    s.day += 1;
    setV((old) => ({ ...old, night: false, phase: 'matin', day: s.day, ghosts: [...old.ghosts, { day: s.day, h: s.h }] }));
    await sleep(450 * s.speed);
  }, [down, fx]);

  const actions = {
    reset,
    climb,
    slide,
    mark: ({ what, on }) => {
      setV((old) => ({ ...old, marks: { ...old.marks, [what]: Boolean(on) } }));
      return Promise.resolve();
    },
    data: ({ n }) => {
      patch({ data: Number(n) });
      return Promise.resolve();
    },
  };

  const acts = {
    /** Every day passes; the height of each morning is written down — the last day shows by itself. */
    run: async (args, ctx) => {
      const s = sim.current;
      await reset();
      const { gen } = s;
      s.speed = 0.42;
      const items = [];
      const log = () => {
        items.push({ top: `matin du jour ${s.day}`, big: `${s.h}${M}` });
        ctx?.zone({ kind: 'log', items: items.slice() });
      };
      log();
      for (;;) {
        await climb();
        if (gen !== s.gen || s.out) break;
        await slide();
        if (gen !== s.gen) break;
        log();
      }
      s.speed = 1;
    },
    /** He touches a height: the snail starts there one morning, and the day passes. */
    pick: (args, ctx) =>
      new Promise((resolve) => {
        const answer = Number(args.answer);
        ctx.zone({ kind: 'label', text: 'Touche une hauteur sur la règle du puits, à gauche.' });
        patch({ pick: true });
        sim.current.picking = async (h) => {
          const s = sim.current;
          const mine = (s.pickGen = (s.pickGen ?? 0) + 1); // a new touch replaces the day still passing
          ctx.hush(); // a new height cuts what Zéro was saying about the last one: it is HIS gesture
          await reset({ height: h, label: 'Un matin' });
          s.busy = true;
          await sleep(300);
          if (mine !== s.pickGen) return;
          const right = h === answer;
          const said = ctx.say(right ? args.right : h < answer ? args.low : args.high, right ? 'good' : 'bad');
          if (right) {
            s.picking = null;
            patch({ pick: false });
          }
          await climb();
          if (mine !== s.pickGen) return;
          s.busy = false;
          if (right) {
            await said;
            resolve();
          }
        };
      }),
  };

  useImperativeHandle(ref, () => ({
    do: (name, args = {}) => (!actions[name] ? Promise.resolve() : args.instant ? quick(() => actions[name](args)) : actions[name](args)),
    act: (name, args, ctx) => (acts[name] ? acts[name](args, ctx) : Promise.resolve()),
    /** The state his finished gesture left: every day run to the exit · the day that starts from the right height. */
    settle: (name, args = {}) =>
      quick(async () => {
        if (name === 'run') await acts.run(args, null);
        if (name === 'pick') {
          await reset({ height: Number(args.answer), label: 'Un matin' });
          await climb();
        }
      }),
    stop: () => {
      sim.current.picking = null;
      patch({ pick: false });
      return reset();
    },
  }));

  // ── the sandbox: he plays the first days himself ──
  const days = Number(sandbox?.days ?? 0);
  const played = v.day > days;
  const evening = v.phase === 'soir';
  const play = async (what) => {
    if (sim.current.busy) return;
    hush();
    sim.current.busy = true;
    patch({ busy: true });
    await (what === 'day' ? climb() : slide());
    sim.current.busy = false;
    patch({ busy: false });
    if (what === 'night' && sim.current.day > days && sandbox.done) say(sandbox.done);
  };

  const snailAt = v.out ? 'translate(112px,178px)' : `translate(260px,${Y(v.h)}px)`;
  const cls = ['tlp-scene', 'tlp-well', v.night && 'is-night', v.out && 'is-out', v.pick && 'is-pick', v.marks.depth && 'mark-depth', v.marks.data && 'mark-data'].filter(Boolean).join(' ');
  const ticks = Array.from({ length: depth + 1 }, (_, h) => h);

  return (
    <>
      <svg className={cls} viewBox="0 0 1366 732" preserveAspectRatio="none" data-tl-scene="well" data-tl-day={v.day} data-tl-height={v.h} data-tl-phase={v.phase}>
        <defs>
          <linearGradient id="tlp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e4e0ff" /><stop offset="1" stopColor="#ffeadb" /></linearGradient>
          <linearGradient id="tlp-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7ecdf" /><stop offset="1" stopColor="#efe0d6" /></linearGradient>
        </defs>
        <rect width="1366" height="200" fill="url(#tlp-sky)" />
        <rect className="night" width="1366" height="200" fill="#c7c8ee" />
        <g className="stars" fill="#fff"><circle cx="1120" cy="60" r="3" /><circle cx="1260" cy="110" r="2.5" /><circle cx="1180" cy="150" r="2" /><circle cx="60" cy="90" r="2.5" /><circle cx="140" cy="46" r="2" /><circle cx="300" cy="110" r="2.5" /></g>
        <g className="sun"><circle cx="1250" cy="112" r="50" fill="#fff3c9" /><circle cx="1250" cy="112" r="35" fill="#ffe08a" /></g>
        <g className="moon"><circle cx="1250" cy="112" r="34" fill="#fffbe6" /><circle cx="1264" cy="102" r="30" fill="#c7c8ee" /></g>
        <g fill="#fff" opacity=".8"><ellipse cx="120" cy="120" rx="66" ry="16" /><ellipse cx="1130" cy="158" rx="56" ry="12" /></g>
        <path d="M0 190Q160 150 330 186T700 176T1100 180T1366 166V200H0Z" fill="#e6d8f2" />
        <g fill="#dccbee"><rect x="1128" y="150" width="54" height="42" /><path d="M1120 152l35-26 35 26z" /><rect x="60" y="150" width="10" height="42" /><circle cx="65" cy="140" r="24" /></g>
        <rect y="190" width="1366" height="542" fill="url(#tlp-earth)" />
        <g stroke="#ead6c8" strokeWidth="3" fill="none"><path d="M0 330q200-24 420 4t500-10 446 8" /><path d="M0 520q260 26 520-4t846 10" /></g>
        <path d="M0 184Q340 176 700 186T1366 180V202H0Z" fill="#cdebd9" />
        {/* the well: the bottom at y = 670, the rim at y = 190 */}
        <rect x="190" y="190" width="140" height="512" fill="#eef2ff" />
        <rect x="192" y="670" width="136" height="32" fill="#bfe3f5" />
        <path d="M190 150V702H330V150" fill="none" stroke="#16203d" strokeWidth="4.5" strokeLinejoin="round" />
        <g fill="#d9cdbd" stroke="#16203d" strokeWidth="3.5"><rect x="166" y="150" width="26" height="40" rx="5" /><rect x="328" y="150" width="26" height="40" rx="5" /></g>
        <path d="M178 150V104M342 150V104M160 106L260 74l100 32z" fill="#f4c9d9" stroke="#16203d" strokeWidth="3.5" strokeLinejoin="round" />
        <line className="brd" x1="150" y1="190" x2="372" y2="190" stroke="#e86fa3" strokeWidth="5" strokeDasharray="9 7" />
        <g>
          {ticks.map((h) => {
            const can = h < depth;
            return (
              <g key={h} className={`tick${can ? ' can' : ''}`} data-tl-tick={h} onClick={can && v.pick ? () => sim.current.picking?.(h) : undefined}>
                {can && <rect className="hit" x="334" y={Y(h) - Math.min(17, ppm / 2)} width="74" height={Math.min(34, ppm)} rx="9" />}
                <line x1="330" y1={Y(h)} x2={can ? 346 : 372} y2={Y(h)} stroke="#16203d" strokeWidth="3" />
                <text x={can ? 352 : 378} y={Y(h) + 5}>{h}{M}</text>
              </g>
            );
          })}
        </g>
        <g>
          {v.ghosts.map((g) => (
            <g key={g.day}><circle cx="204" cy={Y(g.h)} r="5" fill="#7a6ff0" /><text x="214" y={Y(g.h) + 5} fontSize="12" fontWeight="700" fill="#7a6ff0">J{g.day}</text></g>
          ))}
        </g>
        {v.flash && <text key={v.flash.key} className="fl" x="166" y={Y(v.flash.h) - 6} textAnchor="middle" fill={v.flash.color}>{v.flash.text}</text>}
        <g className="flag"><path d="M60 182v-46" stroke="#16203d" strokeWidth="4" strokeLinecap="round" /><path d="M60 136l34 10-34 12z" fill="#2fbf71" stroke="#16203d" strokeWidth="3" strokeLinejoin="round" /></g>
        <g className="snail" style={{ transform: snailAt, transition: v.ms ? `transform ${v.ms}ms ${v.out ? 'ease-out' : 'cubic-bezier(.45,0,.3,1)'}` : 'none' }}>
          <g className="body" transform="translate(-22,-27)">
            <circle cx="18" cy="8" r="15" fill="#f2a93b" stroke="#16203d" strokeWidth="3.5" /><path d="M18 8a7 7 0 107 7" fill="none" stroke="#16203d" strokeWidth="2.8" />
            <path d="M-2 24h40q9 0 9-9v-8" fill="none" stroke="#16203d" strokeWidth="9" strokeLinecap="round" /><path d="M-2 24h40q9 0 9-9v-8" fill="none" stroke="#ffe0b0" strokeWidth="4" strokeLinecap="round" />
            <path d="M44 6l-4-9M50 6l3-9" stroke="#16203d" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      </svg>
      <div className="tlp-clock">
        <span className="tlp-chip" data-tl-clock>{v.label ?? <>Jour {v.day} <small>{v.phase}</small></>}</span>
        <span className="tlp-chip">{v.h}{M}</span>
      </div>
      <div className={`tlp-datac${v.marks.data ? ' lit' : ''}`}>
        {v.data >= 1 && <span style={{ '--c': '#e86fa3' }}>le bord : {depth}{M}</span>}
        {v.data >= 2 && <span style={{ '--c': '#2fbf71' }}>le jour : +{up}{M}</span>}
        {v.data >= 3 && <span style={{ '--c': '#7a6ff0' }}>la nuit : −{down}{M}</span>}
      </div>
      {sandbox && (
        <div className="tlp-card tlp-play tlp-pop" style={{ left: 430, top: 566, zIndex: 3 }} data-tl-sandbox>
          <h3>{sandbox.title}</h3>
          <div className="row">
            <button type="button" className="tlp-btn" data-tl-day-pass disabled={v.busy || played || evening} onClick={() => play('day')}>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffd25e" stroke="#16203d" strokeWidth="2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#16203d" strokeWidth="2" strokeLinecap="round" /></svg>
              Le jour passe
            </button>
            <button type="button" className="tlp-btn" data-tl-night-pass disabled={v.busy || played || !evening} onClick={() => play('night')}>
              <svg viewBox="0 0 24 24"><path d="M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z" fill="#c7c8ee" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" /></svg>
              La nuit passe
            </button>
            <button type="button" className="tlp-btn" title="Recommencer" aria-label="Recommencer" disabled={v.busy} onClick={() => { hush(); fx('tap'); reset(); }}>↺</button>
          </div>
          <p>{played ? 'C’est joué. La suite se trouve en réfléchissant.' : 'Regarde sa hauteur à chaque matin.'}</p>
        </div>
      )}
    </>
  );
});
