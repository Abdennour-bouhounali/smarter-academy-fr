/**
 * « L’atelier des machines »: ONE component, TWO modes. The lab's atelier renders as before (its wall, its modes, its
 * tabs, no mission hook); with `mission` the same component plays a stop of `notion-de-fonction` — no wall, no tabs,
 * Zéro's band with the four moments, the views earned — rendered here at every moment of the three stops.
 */
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MachineAtelier } from './tools/MachineAtelier';
import { stringsIn, typographyErrors } from '../../gameworld/kit/authoring/test/suites';
import { MISSIONS } from '../../../college/3e/organisation_gestion_donnees_fonctions/la-notion-de-fonction/notion-de-fonction/world/yard';
import {
  bandOf,
  enter,
  launchX,
  lay,
  next,
  pickExpr,
  placeWord,
  ran,
  screenOf,
  seal,
  sealed,
  setX,
  stopsOf,
  ticketsOf,
  writeIn,
} from './machineMission';

const noop = () => {};
const html = (el) => renderToString(el).replaceAll('<!-- -->', '');
const STOPS = stopsOf(MISSIONS);
const view = (w, stop) =>
  html(<MachineAtelier state={w} setState={noop} mission={{ stop, api: { current: null }, onDone: noop }} />);
const count = (out, re) => (out.match(re) ?? []).length;
const fixed = () => 0.42;
/**
 * The picture's box in the real layout at 1366 × 768 (walk 5, 2026-12-03): stop 1 its left 60 % of a panel
 * ≈ 1056 wide; stops 2 and 3 the full width of panels ≈ 520 and ≈ 370 (less 12 of padding), under a one-line caption.
 */
const ART = { k1: { w: 620, h: 175 }, k2: { w: 508, h: 120 }, k3: { w: 358, h: 120 } };

/** Plays a stop right, by the pure gestures, and returns every state met. */
function playRight(stop) {
  const seen = [];
  let w = enter(null, stop, fixed);
  for (let n = 0; n < 40 && w.m.moment !== 'sealed'; n += 1) {
    seen.push(w);
    const m = w.m;
    if (m.moment === 'predict') {
      if (stop.mode === 'ticket') w = lay(w, ticketsOf(m.order.mods, m.order.x).right);
      else if (stop.mode === 'write') w = writeIn(writeIn(w, 'in', 'x'), 'out', 'y');
      else w = setX(w, m.order.x);
      seen.push(w);
      w = ran({ ...w, runs: [...w.runs, { x: stop.mode === 'find' ? w.x : m.order.x, n: 1 }] }, stop);
    } else if (m.moment === 'ran') w = next(w, stop, fixed);
    else if (m.moment === 'rule') {
      if (stop.mode === 'ticket') w = { ...w, mods: m.order.mods };
      else if (stop.mode === 'write') w = pickExpr(w, 'expr');
      else w = placeWord(placeWord(w, 'ant', `x:${m.col}`), 'img', `y:${m.col}`);
      seen.push(w);
      w = seal(w, stop);
      seen.push(w);
      w = sealed(w);
    }
  }
  seen.push(w);
  return seen;
}

describe('the lab mode is the atelier as it was', () => {
  it('its wall of situations, its modes, its tabs — and no mission hook', () => {
    const out = html(<MachineAtelier state={null} setState={noop} />);
    expect(out).toContain('data-lab-tool="free-kiosk"');
    expect(out).toContain('lk-rail');
    expect(count(out, /data-lab-situation="[a-z]+"/g)).toBeGreaterThanOrEqual(14);
    expect(out).toContain('data-lab-chip="mode:compare"');
    expect(out).toContain('data-lab-tab="graph"');
    expect(out).toContain('data-lab-tray');
    expect(out).not.toMatch(/data-lab-mission|mx-band|data-lab-moment|mx-scene|data-lab-real/);
  });
});

describe('the mission mode: the same component, a stop of the lesson', () => {
  it('k1 opens on « Prédis »: Zéro’s band, four moments, three tickets beside « Lancer », no wall, no tabs, no tray', () => {
    const stop = STOPS[0];
    const w = enter(null, stop, fixed);
    const out = view(w, stop);
    expect(out).toContain('data-lab-tool="free-kiosk"');
    expect(out).toContain('data-lab-mission="k1"');
    expect(out).toContain('data-lab-moment="predict"');
    expect(out).toContain('data-lab-band="predict"');
    expect(count(out, /data-lab-moment-pill=/g)).toBe(4);
    expect(count(out, /data-lab-choice=/g)).toBe(3);
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*data-lab-launch/);
    expect(out).toContain('data-lab-zone="his"');
    expect(out).not.toMatch(/lk-rail|data-lab-tab=|data-lab-chip="mode:|data-lab-tray/);
    // the formula on top holds the question, never the ticket
    expect(out).toContain('data-lab-formula-tex="g(3) = \\,?"');
    // nothing in his table yet: no value to read the answer from
    expect(out).not.toContain('data-lab-run=');
  });
  it('the views arrive as he earns them: table, then the screen, then the graph', () => {
    const outs = STOPS.map((st) => view(enter(null, st, fixed), st));
    expect(outs.map((o) => count(o, /data-lab-view-on="table"/g))).toEqual([1, 1, 1]);
    expect(outs.map((o) => count(o, /data-lab-view-screen/g))).toEqual([0, 1, 1]);
    expect(outs.map((o) => count(o, /data-lab-view-on="graph"/g))).toEqual([0, 0, 1]);
  });
  for (const stop of STOPS)
    it(`${stop.id}: every moment renders, the band is French and never says « faux »`, () => {
      const states = playRight(stop);
      expect(states.at(-1).m.moment).toBe('sealed');
      const moments = new Set();
      for (const w of states) {
        const out = view(w, stop);
        moments.add(w.m.moment);
        expect(out).not.toMatch(/faux/i);
        // the real-life scene, drawn: the number of the order, the price only once the machine has run
        expect(out).toContain(`data-lab-real="${w.m.order.sit}"`);
        if (w.m.moment === 'predict') {
          expect(out).toContain(`data-lab-real-x="${launchX(w, stop)}"`);
          expect(out).toContain('data-lab-real-out=""');
          expect(out).not.toContain('mx-sc-tag'); // no price drawn before the run
        }
        // every text of a scene, RENDERED in the real panel of its stop at 1366 × 768: units × drawn width / viewBox
        // width — the picture takes its panel's full width (its viewBox is limited by width, not height)
        const art = ART[stop.id];
        // the scene's own viewBox (not Zéro's, not KaTeX's)
        const vb = out.match(/viewBox="([\d. ]+)"[^>]*data-lab-real-art/)?.[1];
        expect(vb).toBeTruthy();
        const [, , vw, vh] = vb.split(' ').map(Number);
        expect((art.h / art.w) * vw).toBeGreaterThanOrEqual(vh); // width-limited: the box is tall enough
        for (const f of out.matchAll(/<text[^>]*font-size="(\d+)"/g)) {
          const px = (Number(f[1]) * art.w) / vw;
          expect(px, `${stop.id} ${w.m.moment}: a tag at ${px.toFixed(1)} px`).toBeGreaterThanOrEqual(
            stop.id === 'k3' ? 13 : 12,
          );
        }
        // before its seal, Zéro says what was seen, never how the machine computes (review of 2026-12-03)
        if (w.m.moment !== 'sealed')
          expect(bandOf(w, stop, false).say).not.toMatch(/d’abord|ordre inverse|parenthèses|on écrit|veut dire/);
        for (const t of stringsIn(bandOf(w, stop, false))) expect(typographyErrors(t), t).toEqual([]);
        if (w.m.moment === 'rule' && stop.mode === 'ticket') expect(out).toContain('data-lab-tray');
        if (w.m.moment === 'predict' && stop.mode === 'write') expect(out).toContain('data-lab-zone="gap:in"');
        if (w.m.moment === 'rule' && stop.mode === 'write') expect(out).toContain('data-lab-zone="gap:expr"');
        if (w.m.moment === 'rule' && stop.mode === 'find') expect(out).toContain(`data-lab-zone="cell:x:${w.m.col}"`);
        if (w.m.moment === 'sealed') expect(out).toContain('data-lab-continue');
      }
      expect([...moments].sort()).toEqual(['predict', 'ran', 'rule', 'seal', 'sealed']);
    });
  it('a wrong prediction: his ticket stays beside what came out, then « Nouvelle commande »', () => {
    const stop = STOPS[0];
    let w = enter(null, stop, fixed);
    const t = ticketsOf(w.m.order.mods, w.m.order.x);
    w = ran({ ...lay(w, t.wrongs[0].v), runs: [{ x: w.m.order.x, n: 1 }], last: w.m.order.x }, stop);
    const out = view(w, stop);
    expect(out).toContain('data-lab-match="0"');
    expect(out).toContain(`data-lab-his="${t.wrongs[0].v}"`);
    expect(out).toContain('data-lab-next');
    expect(out).not.toContain('data-lab-launch');
    // Zéro: what was seen (his ticket is another), never how the machine computes
    const say = bandOf(w, stop, false).say;
    expect(say).toContain(`$${t.wrongs[0].v}$`);
    expect(say).not.toMatch(/d’abord|ordre|\\times|\+\s*\d/);
    // the scene shows what came out, once run
    expect(out).toContain(`data-lab-real-out="${t.right}"`);
    // after the run the scene adds it up: 4 €, 8 €, 12 € on the three boxes, then + 3 € the delivery
    expect(count(out, /class="mx-sc-tag"/g)).toBe(3);
    expect(out).toMatch(/>12 €<\/text>/);
    expect(out).toMatch(/mx-sc-tag is-fee[^]*>\+3 €<\/text>/);
  });
  it('a wrong screen: Zéro shows his screen, never says where x goes; no double of the kiosk’s line', () => {
    const stop = STOPS[1];
    let w = enter(null, stop, fixed);
    const o = w.m.order;
    w = ran({ ...writeIn(writeIn(w, 'in', 'y'), 'out', 'x'), runs: [...w.runs, { x: o.x, n: 1 }], last: o.x }, stop);
    const say = bandOf(w, stop, false).say;
    expect(say).not.toMatch(/parenthèses|on écrit|entre dans|affiche/);
    const out = view(w, stop);
    // the kiosk's line once, in its dark strip — not again in the list of past screens
    expect(w.notes.at(-1)).toMatchObject({ x: o.x, y: w.m.out });
    expect(out.split(`data-lab-screen="kiosk"`).length).toBe(2);
    expect(count(out, /class="mx-lcd"/g)).toBe(w.notes.length - 1);
  });
  it('a refused seal of the words: one text per side, no joint before the full stop', () => {
    const stop = STOPS[2];
    const states = [];
    let w = enter(null, stop, fixed);
    for (let n = 0; n < 30 && w.m.moment !== 'rule'; n += 1) {
      if (w.m.moment === 'predict') w = ran({ ...setX(w, w.m.order.x ?? w.x), runs: w.runs }, stop);
      else w = next(w, stop, fixed);
      states.push(w);
    }
    w = placeWord(placeWord(w, 'img', `x:${w.m.col}`), 'ant', `y:${w.m.col}`);
    w = sealed(seal(w, stop));
    expect(w.m.seal.ok).toBe(false);
    const out = view(w, stop);
    expect(out).toContain(`data-lab-seal-his="img|ant"`);
    expect(out).toMatch(/data-lab-seal-kiosk="[^"|]+\|[^"]+"/);
    // the sentence is ONE child of the flex pair: « 27. », never « 27 . »
    expect(out).toMatch(/mx-pair__his"[^>]*><small>ta phrase<\/small><span>/);
  });
  it('the screen of the second stop: his tokens in the gaps, the five dealt numbers', () => {
    const stop = STOPS[1];
    const w = writeIn(enter(null, stop, fixed), 'in', 'x');
    const out = view(w, stop);
    expect(count(out, /data-lab-choice=/g)).toBe(screenOf(w.m.order).tokens.length);
    expect(out).toContain('data-lab-his="x|"');
  });
});
