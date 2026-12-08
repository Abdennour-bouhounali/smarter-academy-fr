/**
 * « Le chantier des dalles » — a PLAYABLE sketch (`../developper-et-factoriser-3d-jeu.html`): Zéro is the actor.
 * Mission 1: the student prepares an order for the terrace (x + a)(x + b); Zéro carries and lays it; the terrace answers
 * (holes, slabs left over). Mission 2: the customer cancels; the student says which slabs to turn over; what was not
 * turned over stays, doubled. Zéro's chest screen carries the lesson's number: what is still wrong on the terrace.
 * A sketch only: no runtime, no forge, no progress. Built into the page by `build.mjs`.
 */
import { THREE, stage, clear, box, label, std, makeTree, seeded } from '../roots-world-3d/common';

const S = stage({ target: [2, 0.6, 2.5], dist: 17, az: 0.55, el: 0.62 });
const R = S.robot;
const mood = { speed: 0, sad: false };
const engineUpdate = R.update;
R.update = (dt) => engineUpdate(dt, mood); // the stage calls update(dt, {}): give it Zéro's real state

const KINDS = ['sq', 'strip', 'unit'];
const COL = { sq: 0x3b6fd4, strip: 0x19a38a, unit: 0xf2b84b };
const RED = 0xe0524f;
const NAME = ['x²', 'x', '1'];
const ORDERS = [
  [3, 2],
  [1, 4],
  [2, 2],
  [4, 1],
];
const HOME = [-2.4, 2.6];
const st = { mission: 1, oi: 0, x: 3, n: [1, 0, 0], flip: [false, false, false], phase: 'idle' };

let pieces = { sq: [], strip: [], unit: [] }; // what lies on the terrace
let holes = [];
let popping = [];
let queue = [];
let cur = null;
let after = null;
const keys = new Set();

const $ = (id) => document.getElementById(id);
const sgn = (n) => (n < 0 ? '−' : '+');
const term = (c, s, first) => {
  if (c === 0) return '';
  const n = Math.abs(c);
  const body = s === '' ? String(n) : (n === 1 ? '' : n) + s;
  return first ? (c < 0 ? '−' : '') + body : ` ${sgn(c)} ${body}`;
};
const poly = (c2, c1, c0) => {
  let out = '';
  [
    [c2, 'x²'],
    [c1, 'x'],
    [c0, ''],
  ].forEach(([c, s]) => (out += term(c, s, out === '')));
  return out || '0';
};
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const order = () => ORDERS[st.oi];
const need = () => [1, order()[0] + order()[1], order()[0] * order()[1]];
const say = (text) => ($('say').textContent = text);

/** Where each slab of the finished terrace lies. */
function slots() {
  const { x } = st;
  const [a, b] = order();
  const out = { sq: [{ w: x, d: x, cx: x / 2, cz: x / 2 }], strip: [], unit: [] };
  for (let i = 0; i < a; i++) out.strip.push({ w: 1, d: x, cx: x + i + 0.5, cz: x / 2 });
  for (let j = 0; j < b; j++) out.strip.push({ w: x, d: 1, cx: x / 2, cz: x + j + 0.5 });
  for (let i = 0; i < a; i++)
    for (let j = 0; j < b; j++) out.unit.push({ w: 1, d: 1, cx: x + i + 0.5, cz: x + j + 0.5 });
  return out;
}
const slabAt = (kind, s, y = 0.13, color = COL[kind]) => box(s.w - 0.1, 0.26, s.d - 0.1, std(color), s.cx, y, s.cz);
const pileOf = (kind) => [-3, { sq: 0.9, strip: 3.2, unit: 5 }[kind]];

// what Zéro carries: one small slab per kind, shown above his head while he flies
const CARRY = { sq: [1.1, 1.1], strip: [0.45, 1.1], unit: [0.45, 0.45] };
const carried = Object.fromEntries(
  KINDS.map((kind) => {
    const m = box(CARRY[kind][0], 0.2, CARRY[kind][1], std(COL[kind]));
    m.visible = false;
    S.scene.add(m);
    return [kind, m];
  }),
);
const carry = (kind) => KINDS.forEach((k) => (carried[k].visible = k === kind));

function tag(text, x, y, z, h = 0.75, bg) {
  const t = label(text, h, bg);
  t.position.set(x, y, z);
  return t;
}

function build() {
  const w = S.world;
  clear(w);
  pieces = { sq: [], strip: [], unit: [] };
  holes = [];
  popping = [];
  queue = [];
  cur = null;
  after = null;
  carry(null);
  st.phase = 'idle';
  mood.sad = false;
  mood.speed = 0;
  const { x } = st;
  const [a, b] = order();
  const W = x + a;
  const D = x + b;
  // the site: the ground, the terrace's bed, the depot and its three piles, the pallet for what is left over
  w.add(box(W + 13, 1, D + 9, std(0xd9a066), W / 2 - 1.5, -0.5, D / 2));
  w.add(box(W + 0.4, 0.1, D + 0.4, std(0x7a5c3a), W / 2, 0.01, D / 2));
  w.add(box(2.4, 0.16, 6.4, std(0x9a7b52), -4.2, 0.04, 3));
  for (let n = 0; n < 5; n++) w.add(box(1.5, 0.22, 1.5, std(COL.sq), -4.2, 0.2 + n * 0.24, 0.9));
  for (let n = 0; n < 5; n++) w.add(box(0.6, 0.22, 1.5, std(COL.strip), -4.2, 0.2 + n * 0.24, 3.2));
  for (let n = 0; n < 5; n++) w.add(box(0.6, 0.22, 0.6, std(COL.unit), -4.2, 0.2 + n * 0.24, 5));
  w.add(tag('x²', -5.6, 1.2, 0.9), tag('x', -5.6, 1.2, 3.2), tag('1', -5.6, 1.2, 5));
  w.add(box(2.2, 0.16, 2.6, std(0x9a7b52), W + 2.8, 0.04, D / 2));
  w.add(tag('x', x / 2, 0.9, -0.8), tag(`+ ${a}`, x + a / 2, 0.9, -0.8), tag('x', W + 0.8, 0.9, x / 2));
  w.add(tag(`+ ${b}`, W + 0.8, 0.9, x + b / 2));
  const rand = seeded(9);
  [
    [-6, D + 2.6],
    [W + 4.6, -2.4],
    [W + 4.8, D + 2.4],
  ].forEach(([tx, tz]) => {
    const t = makeTree('meadow', rand, 1.3);
    t.position.set(tx, 0, tz);
    w.add(t);
  });
  if (st.mission === 2) {
    const sl = slots();
    KINDS.forEach((kind) =>
      sl[kind].forEach((s) => {
        const m = slabAt(kind, s);
        pieces[kind].push({ m, s });
        w.add(m);
      }),
    );
  }
  R.group.position.set(HOME[0], 0, HOME[1]);
  R.group.rotation.y = S.view.az;
  R.setChest('?');
  S.view.target.set(W / 2 - 1, 0.6, D / 2);
  S.view.dist = 8 + (W + D) * 0.8;
  ui();
  if (st.mission === 1) {
    $('line').textContent = `(x + ${a})(x + ${b}) = ?`;
    say(
      `Commande : une terrasse de x + ${a} sur x + ${b}. Combien de dalles de chaque sorte ? Prépare la commande, je la pose.`,
    );
  } else {
    $('line').textContent = `−(${poly(...need())}) = ?`;
    say('Le client annule sa commande. Sur le bon de retour, quelles dalles dois-je retourner ?');
  }
}

function ui() {
  document
    .querySelectorAll('[data-mission]')
    .forEach((b) => b.classList.toggle('on', +b.dataset.mission === st.mission));
  document.querySelectorAll('[data-only]').forEach((e) => (e.hidden = +e.dataset.only !== st.mission));
  KINDS.forEach((_, i) => {
    $(`n${i}`).textContent = st.n[i];
    $(`f${i}`).classList.toggle('on', st.flip[i]);
    $(`f${i}`).textContent = `${st.flip[i] ? '−' : '+'} ${NAME[i]}`;
  });
  $('xv').textContent = `x = ${st.x} m`;
  const busy = st.phase === 'busy';
  ['go', 'send', 'next', 'xc', 'again'].forEach((id) => ($(id).disabled = busy));
}

const fly = (to, dur, kind, done) => queue.push({ to, dur, kind, done });

/** Mission 1 — Zéro lays what was ordered; the terrace shows what is missing and what is left over. */
function deliver() {
  if (st.phase === 'busy') return;
  build();
  st.phase = 'busy';
  ui();
  const sl = slots();
  const nd = need();
  const jobs = [];
  KINDS.forEach((kind, i) => {
    for (let j = 0; j < st.n[i]; j++) jobs.push({ kind, slot: sl[kind][j] || null, extra: j - nd[i] });
  });
  const dur = Math.min(0.42, Math.max(0.1, 5 / Math.max(1, jobs.length)));
  const [a, b] = order();
  const W = st.x + a;
  const D = st.x + b;
  jobs.forEach((job) => {
    fly(pileOf(job.kind), dur * 0.45, null);
    if (job.slot) {
      fly([job.slot.cx, job.slot.cz], dur * 0.55, job.kind, () => {
        const m = slabAt(job.kind, job.slot);
        pieces[job.kind].push({ m, s: job.slot });
        S.world.add(m);
      });
    } else {
      // more than the terrace takes: it goes on the pallet
      const i = KINDS.indexOf(job.kind);
      fly([W + 2.8, D / 2 + 1.6], dur * 0.55, job.kind, () => {
        const y = 0.24 + Math.min(job.extra, 9) * 0.24;
        S.world.add(box(CARRY[job.kind][0], 0.22, CARRY[job.kind][1], std(COL[job.kind]), W + 2.2 + i * 0.6, y, D / 2));
      });
    }
  });
  fly([-1.4, D + 1.5], 0.6, null);
  after = () => {
    let empty = 0;
    let over = 0;
    KINDS.forEach((kind, i) => {
      over += Math.max(0, st.n[i] - nd[i]);
      sl[kind].slice(st.n[i]).forEach((s) => {
        empty += 1;
        const h = new THREE.Mesh(
          new THREE.PlaneGeometry(s.w - 0.12, s.d - 0.12),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7 }),
        );
        h.rotation.x = -Math.PI / 2;
        h.position.set(s.cx, 0.08, s.cz);
        holes.push(h);
        S.world.add(h);
      });
    });
    R.group.rotation.y = S.view.az; // he turns to the student: his chest screen is read
    st.phase = 'done';
    if (!empty && !over) {
      R.setChest('0', true);
      R.cheer();
      $('line').textContent = `(x + ${a})(x + ${b}) = ${poly(...nd)}`;
      say('Pile ce qu’il faut : la terrasse est complète. Change x pour voir : la même commande marche encore.');
    } else {
      mood.sad = true;
      R.setChest(String(empty + over), false);
      $('line').textContent = `(x + ${a})(x + ${b}) = ?     ta commande : ${poly(...st.n)}`;
      const parts = [];
      if (empty) parts.push(`Il reste ${plural(empty, 'emplacement vide', 'emplacements vides')} : regarde où.`);
      if (over) parts.push(`${plural(over, 'dalle est restée', 'dalles sont restées')} sur la palette.`);
      say(parts.join(' '));
    }
    ui();
  };
}

/** Mission 2 — the return slip: a slab turned over cancels its twin; a slab NOT turned over arrives a second time. */
function sendBack() {
  if (st.phase === 'busy') return;
  build();
  st.phase = 'busy';
  ui();
  const [a, b] = order();
  const W = st.x + a;
  const D = st.x + b;
  const nd = need();
  fly([W / 2, D / 2], 0.9, null, () => {
    KINDS.forEach((kind, i) =>
      pieces[kind].forEach(({ m, s }) => {
        if (st.flip[i]) {
          m.material.color.setHex(RED);
          popping.push({ m, t: 0 });
        } else S.world.add(slabAt(kind, s, 0.41));
      }),
    );
  });
  fly([-1.4, D + 1.5], 1.1, null);
  after = () => {
    const left = nd.map((n, i) => (st.flip[i] ? 0 : 2 * n));
    const count = left.reduce((t, n) => t + n, 0);
    const slip = poly(...nd.map((n, i) => (st.flip[i] ? -n : n)));
    R.group.rotation.y = S.view.az; // he turns to the student: his chest screen is read
    st.phase = 'done';
    if (!count) {
      R.setChest('0', true);
      R.cheer();
      $('line').textContent = `−(${poly(...nd)}) = ${slip}`;
      say('Chaque dalle a rencontré sa dalle retournée : il ne reste rien. La commande est annulée.');
    } else {
      mood.sad = true;
      R.setChest(String(count), false);
      $('line').textContent = `ton bon de retour : ${slip}     il reste : ${poly(...left)}`;
      say(
        `Il reste ${plural(count, 'dalle', 'dalles')} sur la terrasse : celles que tu n’as pas retournées sont arrivées en double.`,
      );
    }
    ui();
  };
}

S.frame((dt, t) => {
  holes.forEach((h) => (h.material.opacity = 0.45 + 0.3 * Math.sin(t * 5)));
  popping = popping.filter((p) => {
    p.t += dt * 1.6;
    p.m.scale.setScalar(Math.max(0.001, 1 - p.t));
    p.m.position.y = 0.13 + p.t * 1.2;
    if (p.t >= 1) S.world.remove(p.m);
    return p.t < 1;
  });
  const pos = R.group.position;
  if (!cur && queue.length) {
    cur = queue.shift();
    cur.t = 0;
    cur.from = [pos.x, pos.z];
    carry(cur.kind);
  }
  if (cur) {
    cur.t += dt / cur.dur;
    const e = Math.min(1, cur.t);
    const k = e * e * (3 - 2 * e);
    const dx = cur.to[0] - cur.from[0];
    const dz = cur.to[1] - cur.from[1];
    pos.set(cur.from[0] + dx * k, 0.25, cur.from[1] + dz * k);
    if (Math.abs(dx) + Math.abs(dz) > 0.01) R.group.rotation.y = Math.atan2(dx, dz);
    mood.speed = 5;
    if (e >= 1) {
      cur.done?.();
      cur = null;
      if (!queue.length) {
        mood.speed = 0;
        pos.y = 0;
        carry(null);
        after?.();
        after = null;
      }
    }
  } else {
    // the student flies Zéro himself with the arrow keys
    const vx = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);
    const vz = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
    const moving = vx !== 0 || vz !== 0;
    if (moving) {
      const len = Math.hypot(vx, vz);
      pos.x = Math.max(-7, Math.min(14, pos.x + (vx / len) * 5 * dt));
      pos.z = Math.max(-3, Math.min(11, pos.z + (vz / len) * 5 * dt));
      R.group.rotation.y = Math.atan2(vx, vz);
    }
    mood.speed = moving ? 5 : 0;
  }
  KINDS.forEach((kind) => carried[kind].visible && carried[kind].position.set(pos.x, pos.y + 1.75, pos.z));
});

window.addEventListener('keydown', (e) => {
  if (!e.key.startsWith('Arrow')) return;
  keys.add(e.key);
  e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.key));
document
  .querySelectorAll('[data-mission]')
  .forEach((b) => (b.onclick = () => ((st.mission = +b.dataset.mission), build())));
KINDS.forEach((_, i) => {
  $(`m${i}`).onclick = () => ((st.n[i] = Math.max(0, st.n[i] - 1)), ui());
  $(`p${i}`).onclick = () => ((st.n[i] = Math.min(20, st.n[i] + 1)), ui());
  $(`f${i}`).onclick = () => ((st.flip[i] = !st.flip[i]), ui());
});
$('go').onclick = deliver;
$('send').onclick = sendBack;
$('again').onclick = build;
$('next').onclick = () => {
  st.oi = (st.oi + 1) % ORDERS.length;
  st.n = [1, 0, 0];
  st.flip = [false, false, false];
  build();
};
$('xc').onclick = () => {
  const replay = st.mission === 1 && st.phase === 'done';
  st.x = st.x === 4 ? 2 : st.x + 1;
  if (replay) deliver();
  else build();
};
$('zin').onclick = () => S.zoom(0.85);
$('zout').onclick = () => S.zoom(1.18);
build();
