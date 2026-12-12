/**
 * « Le globe des correspondants » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and
 * its layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this
 * world's prefix `gb`, and the gestures of its own: a handle SLID (the globe turned, the arch swung, the ring slid,
 * the hoop turned round a pin, the loupe moved), a thing TAPPED (the string, the ribbon), and the N / S, E / O chips
 * of a coordinate card.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'gb',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-gb-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every
 * move calls `o.move(id, at, start)` with the pointer in the scene's units; `o.end(id, at, start)` once released.
 * `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  let start = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-gb-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-gb-handle]')?.dataset.gbHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    start = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at, start);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last, start);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last, start);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-gb-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `gb${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-gb-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * A COORDINATE CARD in the console: two typed numbers, each with its pair of letters (N / S, E / O) chosen by a chip —
 * each chip its own button (a replayed click carries no pointer position). → { node, read() → { la, ns, lo, eo }
 * (a number or null, a letter or null), set(lat, lon) (the twins of the arch and the ring), lock(), onInput(fn) }.
 * `o`: { id, latLabel, lonLabel, go, onGo }.
 */
export function coordCard(ctx, sh, o) {
  const fLat = ctx.field(o.latLabel, '°', `${o.id}-lat`);
  const fLon = ctx.field(o.lonLabel, '°', `${o.id}-lon`);
  const pick = { ns: null, eo: null };
  const chips = (which, letters) => {
    const row = ctx.el(`<div class="gb-chips" data-gb-chips="${o.id}-${which}"></div>`);
    const btns = letters.map((l) => {
      const b = ctx.button(l, `${o.id}-${l}`, 'gb-chip');
      b.onclick = () => {
        ctx.touch?.();
        ctx.sfx.tap();
        pick[which] = l;
        btns.forEach((x) => x.classList.toggle('is-on', x === b));
        o.onInput?.();
      };
      row.appendChild(b);
      return b;
    });
    return { row, btns };
  };
  const ns = chips('ns', ['N', 'S']);
  const eo = chips('eo', ['E', 'O']);
  const rowOf = (f, c) => {
    const r = ctx.el('<div class="gb-coordrow"></div>');
    r.append(f.node, c.row);
    return r;
  };
  const go = ctx.button(o.go, `${o.id}-ok`, 'k2-btn--go');
  const node = ctx.el(`<div class="gb-coord" data-gb-coord="${o.id}"></div>`);
  node.append(rowOf(fLat, ns), rowOf(fLon, eo), go);
  for (const f of [fLat, fLon]) ctx.on(f.input, 'input', () => o.onInput?.());
  ctx.on(fLat.input, 'keydown', (e) => e.key === 'Enter' && go.click());
  ctx.on(fLon.input, 'keydown', (e) => e.key === 'Enter' && go.click());
  go.onclick = () => {
    if (go.disabled) return;
    ctx.touch?.();
    o.onGo();
  };
  const setChip = (c, which, l) => {
    pick[which] = l;
    c.btns.forEach((x) => x.classList.toggle('is-on', x.textContent.trim() === l));
  };
  return {
    node,
    go,
    fields: [fLat, fLon],
    read: () => ({ la: fLat.value(), ns: pick.ns, lo: fLon.value(), eo: pick.eo }),
    /** The card follows the arch and the ring (`lat`, `lon` signed degrees). */
    set: (lat, lon) => {
      fLat.input.value = String(Math.abs(lat));
      fLon.input.value = String(Math.abs(lon));
      fLat.node.classList.add('has-value');
      fLon.node.classList.add('has-value');
      if (lat !== 0) setChip(ns, 'ns', lat < 0 ? 'S' : 'N');
      if (lon !== 0 && Math.abs(lon) !== 180) setChip(eo, 'eo', lon < 0 ? 'O' : 'E');
    },
    lock: () => {
      go.disabled = true;
      fLat.lock(true);
      fLon.lock(true);
      [...ns.btns, ...eo.btns].forEach((b) => (b.disabled = true));
    },
    mark: (ok) => {
      for (const f of [fLat, fLon]) {
        f.node.classList.toggle('is-ok', ok);
        f.node.classList.toggle('is-no', !ok);
      }
    },
  };
}

/** His card read as signed degrees (+ N / E), or null when a part is missing (no letter is needed at 0°, or 180°). */
export const signedOf = ({ la, ns, lo, eo }) =>
  la === null || lo === null || (!ns && la !== 0) || (!eo && lo !== 0 && lo !== 180)
    ? null
    : [ns === 'S' ? -la : la, eo === 'O' ? -lo : lo];
