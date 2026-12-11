/**
 * « LIGNE EXPRESS » — THE EVENING (GAME_WORLD.md « Ligne Express »): one evening of deliveries on an electric cargo bike,
 * always riding to the right — played by kit2d's runner (`kit2d/world2d.js › mountWorld2d`, since 2026-12-11; the
 * world's private engine of 2026-12-06 is gone). The runner owns the frame, the top bar, the sound, Zéro's voice and
 * card, the windows (« 📘 Fiche »), « 🗺️ Le plan », the pause, « 🧪 Labo », the road and its rides, the test runs, the
 * save and the loop; THIS file gives what is the evening's own, through the runner's spec (`SPEC` below) and its
 * `own(K)`: the title card (the bike's colour and helmet), the opening question on the depot's radio, the check-up,
 * the five places (`places/*.js`), the order slip after each of them, the last round in three parts, the end card,
 * the badges, the outings of later days. Mounted by the slab yard's shell (`LigneExpress.jsx`): `mountExpress(host,
 * lesson, opts)` → { dispose }. The lesson's content is `lesson.express` (its `world/express.js`): this file names no
 * lesson.
 *
 * THE EVENING (`rules.js › SEGMENTS`): the check-up (what he must know before the lesson, easy questions first), then
 * five stops (`places/*.js`), each reached by a ride where he picks up bolts and dodges cones (owner, 2026-12-03: a fun
 * game between study steps), each played freely first, then tested, then written as on the brevet (`brevetCopy`), then
 * its words in the lesson's window (`fiche.js` — open at any moment from « 📘 »); and the last round, a final test.
 * THE TWO TESTS (check-up, last round) are kit2d's PLATFORM RUN (`kit2d/testRun.js`): he jumps over cones and stomps
 * the « grignoteurs » between two questions, then three answer parcels fly in on balloons and TRAVEL WITH HIM — no time
 * limit, no speed control (owner, 2026-12-06); only his first try counts.
 * ROUND 6 (owner, 2026-12-07): the evening PASSES — one pale hour per stop (`city.js › EVENING`; here the hour IS the
 * stop's index, `SPEC.hourOf`) —, each ride is a designed road (`tracks.js › SCRIPTS`), a place done is an order
 * delivered (`delivered`: a stamped slip, « En route » pressed by him), feats are badges (`badge`).
 * THE OWNER'S EIGHT DECISIONS (2026-12-07, `docs/reports/ligne-express-council-plan.md`): his bike's colour and helmet
 * are chosen free on the title card; the music plays the whole evening, lower in the four mission places (the depot
 * keeps the road's level: `quiet: false`); ✕ opens a pause whose « tests sans obstacles » is off by default; an answer
 * given after opening the fiche on that question is « aidée » — kept, never sent as evidence; the score only goes up
 * (a « Rebond » after a miss, a bump costs nothing, at least one star); the convoy is a relay between teammates.
 */
import * as L from '../kit2d/learning';
import { createCopy } from '../kit2d/copy';
import { GRAVITY, JUMP, ZX } from '../kit2d/ride';
import { BIKE_COLORS, HELMETS, helmet, zeroBody } from '../kit2d/rideArt';
import { firework, landmark } from '../kit2d/city';
import { mountWorld2d } from '../kit2d/world2d';
import { runOf } from '../vault/rules';
import { labOf } from './fiche';
import { borneScene } from './places/borne';
import { convoyScene } from './places/convoy';
import { crepeScene } from './places/crepe';
import { depotScene } from './places/depot';
import { gpsScene } from './places/gps';
import { reasonsBox } from './places/shell';
import { canRepair, repairCard } from './repairs';
import * as R from './rules';
import { BADGES, SCRIPTS } from './tracks';
import './ligneExpress.css';

/** The evening's stops, in order (`rules.js › SEGMENTS`): their names on the map, the rides' signs and the top bar. */
const ROUTE = [
  { id: 'check', icon: '🩺', name: 'Check-up' },
  { id: 'borne', icon: '🔌', name: 'La borne' },
  { id: 'gps', icon: '🛰️', name: 'Le GPS' },
  { id: 'convoi', icon: '🤝', name: 'Le convoi' },
  { id: 'crepe', icon: '🥞', name: 'La crêperie' },
  { id: 'depot', icon: '🏭', name: 'Le dépôt' },
  { id: 'rush', icon: '🏁', name: 'La dernière tournée' },
];
/** The content's part of each place (its `module`). */
const PART_OF = { borne: 'borne', gps: 'gps', convoi: 'rivals', crepe: 'crepe' };
/** The four mission places (the order slips count them); the depot delivers nothing. */
const PLACES = ['borne', 'gps', 'convoi', 'crepe'];
/** Where each stop sits on the map's drawing (1100 × 360): the road winds from the left to the right. */
const SPOTS = [
  [90, 250],
  [250, 120],
  [410, 250],
  [570, 120],
  [730, 250],
  [880, 120],
  [1020, 250],
];
/**
 * The recorded effects (`public/sounds/ligne-express/`, SOURCES.md there): `g` the gain, `spread` the speed jitter. They
 * REPLACE kit2d's shared set (`SPEC.recorded` is a function): the evening plays its own recordings.
 */
const RECORDED = {
  tap: { g: 0.3, spread: 0.05 },
  good: { g: 0.45, spread: 0 },
  great: { g: 0.5, spread: 0 },
  // « Wrong Answer Buzzer » left on 2026-12-10 (its page does not say how it was made): the shared soft thump
  bad: { g: 0.45, spread: 0, src: 'fx/wrong' },
  pour: { g: 0.5, spread: 0.06 },
  boom: { g: 0.35, spread: 0.08 },
  reward: { g: 0.4, spread: 0.05, src: 'fx/reward' },
  bolt: { g: 0.4, spread: 0.06 },
  bump: { g: 0.6, spread: 0.06 },
  whoosh: { g: 0.35, spread: 0.06 },
  jump: { g: 0.35, spread: 0.06 },
  stomp: { g: 0.5, spread: 0.06 },
  bell: { g: 0.35, spread: 0 },
  page: { g: 0.5, spread: 0.05 },
};
/** The hour of a stop of the evening: its index (`city.js › EVENING`, the last stops share the night). */
const hourOf = (id) => Math.max(0, R.SEGMENTS.indexOf(id));

/**
 * THE EVENING'S OWN PARTS, built on the runner's handle `K` (`kit2d/world2d.js`, « own(K) »): its scenes (they replace
 * the runner's title card, opening question, check-up and last round, and play the five stops), its badges, where he
 * is (the top bar names the stop with its icon), its mistake repairs and its development hooks.
 */
function eveningOf(K) {
  const { X, S, write, opts, lesson, rand, stage, ask, say, button, el, tex, later, on, sfx, afterVoice } = K;
  const { world, road, city, frame, modal, fiche, go, advance, rideScene, learn, cheer, setBolts, V, $, FW } = K;
  const { burst, burstAt, shake, puff, iris } = K.fx;
  const { setLand } = city;
  const { laneKeys, paintSpeed } = road;
  const audio = K.audio;
  const parcelRun = (o) => K.parcelRun(o);
  /** Where he is on the evening: the map's button names it, with its icon (« 🗺️ Le plan · 🔌 La borne »). */
  const route = (id) => {
    const r = ROUTE.find((x) => x.id === id);
    K.here(id, r ? `${r.icon} ${r.name}` : '');
  };
  /** A place's window, just lived: « 📘 » pulses as it joins the fiche (kit2d's `windowOf` does the rest). */
  const windowOf = (key, then) => {
    $('[data-lx-fiche]').classList.remove('is-new');
    void $('[data-lx-fiche]').offsetWidth;
    $('[data-lx-fiche]').classList.add('is-new');
    K.windowOf(key, then);
  };
  // ⛶ shows when the evening fills the screen
  on(document, 'fullscreenchange', () =>
    $('[data-lx-full]').classList.toggle('is-on', Boolean(document.fullscreenElement)),
  );
  /** Paper that rains over a win. */
  const confetti = (n = 70) => {
    const fx = $('[data-lx-fx]');
    for (let i = 0; i < n; i += 1) {
      const c = document.createElement('i');
      c.className = 'lx-confetti';
      c.style.left = `${(rand() * FW()).toFixed(0)}px`;
      c.style.background = ['#3b6cf6', '#19a3a8', '#f2b84b', '#e86fa3', '#7a6ff0', '#2fbf71'][i % 6];
      c.style.animationDelay = `${(rand() * 0.7).toFixed(2)}s`;
      c.style.animationDuration = `${(1.6 + rand() * 1.2).toFixed(2)}s`;
      c.style.setProperty('--sway', `${((rand() * 2 - 1) * 120).toFixed(0)}px`);
      fx.appendChild(c);
      later(() => c.remove(), 3600);
    }
  };
  /**
   * THE BADGES (`tracks.js › BADGES`): a feat of the road or of the lesson, said once in a corner, kept in the save and
   * shown on the last card. Never a grade, never taken back.
   */
  const badge = (id) => {
    const b = BADGES.find((x) => x.id === id);
    if (!b || S.badges.includes(id)) return;
    S.badges.push(id);
    write();
    const pop = el(
      `<div class="lx-badge-pop" data-lx-badge-pop="${id}" role="status"><i>${b.icon}</i><span><small>Badge gagné</small><b>${b.name}</b></span></div>`,
    );
    $('[data-lx-fx]').appendChild(pop);
    later(() => pop.remove(), 3600);
  };

  /**
   * THE BREVET COPY (owner, 2026-12-06: « a game to teach real students who have exams too »): kit2d's copy
   * (`kit2d/copy.js`), a perfect one bursting « Copie parfaite ✍️ » over its card.
   */
  const brevetCopy = createCopy({
    el,
    tex,
    on,
    sfx,
    say,
    afterVoice,
    burstAt,
    shuffle: (list) => R.shuffle(list, rand),
    typed: R.typed,
    prefix: 'lx',
  });

  // ───────────────────────── the five places (`places/*.js`) ─────────────────────────
  const ctx = {
    X,
    S,
    rand,
    stage,
    ask,
    say,
    field: K.field,
    button,
    draggable: K.draggable,
    burst,
    burstAt,
    shake,
    sfx,
    later,
    afterVoice,
    on,
    audio,
    route,
    evidence: K.evidence,
    fresh: K.fresh,
    windowOf,
    brevetCopy,
    learn,
    local: K.local,
    tex,
    el,
    world,
    badge,
    cheer,
    gain: K.gain,
    shuffle: K.shuffle,
    confetti,
    finish: (segment) => finish(segment),
    advance: (segment) => advance(segment),
  };
  /** A stop's scene: Zéro's bike stays drawn under it (the runner hides it in a place of its own). */
  function place(make, look = {}) {
    return () => Object.assign(make(ctx), { rider: true }, look);
  }

  /** Where Zéro catches the road's things: a little ahead of his saddle. */
  const HX = ZX + 10;
  const runHelp =
    '<p class="lx-keys" data-lx-noread><kbd>Espace</kbd> sauter · <kbd>←</kbd><kbd>→</kbd> avancer · ou un clic sur le colis de ta réponse</p>';

  // ───────────────────────── 0. THE CHECK-UP ─────────────────────────
  const checkScene = ({ resume = false } = {}) => {
    const C = X.check;
    if (!resume) delete S.where.runs.check;
    let run = null;
    let streak = 0;
    const begin = () => {
      // the question he had reached, his first tries so far
      const { i: from, firsts } = S.where.runs.check ?? { i: 0, firsts: [] };
      const answers = [...firsts];
      const end = () => {
        const rep = R.checkReport(C.questions, answers);
        S.check = { right: rep.right, total: rep.total, missed: rep.missed };
        if (rep.right === rep.total) badge('pret');
        report(rep);
      };
      if (from >= C.questions.length) {
        end();
        return;
      }
      run = parcelRun({
        segment: 'check',
        from,
        count: C.questions.length,
        item: (i) => ({ q: C.questions[i].q, gates: R.gatesOf(C.questions[i], rand), voice: `check-q${i + 1}` }),
        counter: (i) => `Question ${i + 1} / ${C.questions.length}`,
        onAnswer: (i, ok, g) => {
          // only his first try is counted; after a miss he keeps choosing until he catches the right parcel
          const again = answers.length > i;
          S.where.runs.check = { id: 'check', i: ok ? i + 1 : i, firsts: again ? [...answers] : [...answers, ok] };
          write();
          if (again) {
            say(ok ? 'Trouvé ! On repart.' : g.why, ok ? 'good' : 'bad');
            return;
          }
          const rebound = answers.length > 0 && answers.at(-1) === false;
          answers.push(ok);
          if (ok) {
            // decision 6: nothing is taken away — a right answer after a miss is a « Rebond »
            streak += 1;
            setBolts(S.bolts + (rebound ? 2 : 1));
            if (rebound) badge('rebond');
            say(
              rebound
                ? 'Rebond ! Bien repris : +2 ⚡'
                : streak >= 3
                  ? `🔥 ${streak} bonnes réponses !`
                  : 'Bonne réponse ! On repart.',
              'good',
            );
            return;
          }
          say(g.why, 'bad');
        },
        onEnd: end,
      });
    };
    return {
      id: 'check',
      run: true,
      still: () => true,
      enter() {
        route('check');
        world.lane = 2;
        world.target = 0;
        setLand('check', 210);
        if (S.where.runs.check) {
          begin();
          return;
        }
        say(X.hello, '', { voice: ['hello', 'check-intro'] });
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="check-intro">
          <div class="lx-card__tag">🩺 ${C.title}</div>
          <h2>${C.questions.length} questions avant la leçon</h2>
          <p data-lx-read="check-intro">${C.intro}</p>
          <p class="lx-card__calm">⏳ Aucune question n’est chronométrée : les colis roulent avec toi jusqu’à ta réponse.</p>
          ${runHelp}</div>`);
        const start = button('Je démarre ▶', 'check-start', 'lx-btn--go');
        card.appendChild(start);
        stage.appendChild(card);
        start.onclick = () => {
          sfx.whoosh();
          stage.innerHTML = '';
          say('Saute sur les grignoteurs (ils mangent les batteries) : +1 ⚡ !');
          begin();
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => run?.leave(),
    };
  };
  const report = (rep) => {
    ask('');
    say('');
    world.target = 60;
    opts.onModule?.(0);
    const topics = X.check.topics;
    const all = rep.right === rep.total;
    const card = el(`<div class="lx-card lx-card--center lx-report" data-lx-card="check-report">
      <div class="lx-card__tag">🩺 ${X.check.title}</div>
      <div class="lx-score"><b>${rep.right}</b><span>/ ${rep.total}</span></div>
      <h2>${all ? 'Équipement parfait : tu es prêt.' : rep.right >= rep.total - 2 ? 'Presque prêt !' : 'Quelques révisions t’aideront.'}</h2>
      ${
        rep.missed.length
          ? `<p>À revoir (maintenant, ou après la leçon) :</p><div class="lx-links">${rep.missed
              .map((t) => `<button class="lx-link" data-lx-revise="${t}">📗 ${topics[t].name}</button>`)
              .join('')}</div>`
          : '<p>Proportionnalité, image, repère : tout y est.</p>'
      }
    </div>`);
    const goBtn = button(rep.missed.length ? 'Je pars quand même ▶' : 'En route ▶', 'check-go', 'lx-btn--go');
    card.appendChild(goBtn);
    stage.appendChild(card);
    card.querySelectorAll('[data-lx-revise]').forEach((b) => {
      b.onclick = () => {
        write();
        opts.onNext?.(topics[b.dataset.lxRevise].path);
      };
    });
    if (all) sfx.great();
    goBtn.onclick = () => {
      sfx.tap();
      advance('check');
    };
  };

  // ───────────────────────── 5. THE LAST ROUND: the final test ─────────────────────────
  const rushScene = ({ resume = false } = {}) => {
    const Q = X.rush;
    if (!resume) {
      delete S.where.runs.rush;
      delete S.where.tapes.rush;
    }
    const was = S.where.runs.rush ?? null;
    const gen = runOf(
      Q.generators,
      Q.kinds.map((k) => [k, { key: k }]),
      rand,
    );
    let run = null;
    let mult = was?.mult ?? 1;
    let score = was?.score ?? 0;
    let right = was?.right ?? 0;
    let sorted = 0; // part 2: the situations judged AND justified at his first try
    const KEYS = Object.keys(X.windows);
    const head = (n, name) => `<div class="lx-card__tag">🏁 ${Q.title} · partie ${n} / 3 — ${name}</div>`;
    /**
     * PART 2 — THE SORT (the plan of 2026-12-07: recognise, DECIDE, produce): four situations, « linéaire » or not,
     * then why. No clock; a situation judged and justified at his first try feeds its skill (the form « decide »).
     */
    function sortPart() {
      ask('');
      world.target = 0;
      const list = R.shuffle(Q.sort ?? [], rand);
      let k = 0;
      const next = () => {
        stage.innerHTML = '';
        if (k >= list.length) {
          problemPart();
          return;
        }
        const s = list[k];
        let first = true;
        const card = el(`<div class="lx-card lx-card--center lx-sortcard" data-lx-card="rush-sort">
          ${head(2, 'le tri')}
          <h2>Linéaire ou pas ? <small>${k + 1} / ${list.length}</small></h2>
          <p class="lx-sortcard__text" data-lx-sort-text>${tex(s.text)}</p>
          <div class="lx-row lx-row--center" data-lx-sort-row></div>
          <div class="lx-sortcard__why" data-lx-sort-why></div></div>`);
        const row = card.querySelector('[data-lx-sort-row]');
        [
          [true, 'Linéaire', 'rush-sort-yes'],
          [false, 'Pas linéaire', 'rush-sort-no'],
        ].forEach(([yes, label, data]) => {
          const b = button(label, data);
          b.onclick = () => {
            if (yes !== s.linear) {
              first = false;
              b.disabled = true;
              sfx.bad();
              say(yes ? Q.sortHint.linear : Q.sortHint.not, 'bad');
              return;
            }
            sfx.good();
            row.querySelectorAll('button').forEach((q) => (q.disabled = true));
            b.classList.add('is-on');
            say('Oui. Et pourquoi ?', 'good');
            card.querySelector('[data-lx-sort-why]').appendChild(
              reasonsBox(ctx, s.reasons, 'rush-sort', (firstWhy) => {
                if (first && firstWhy) {
                  learn.ok(s.key, 'decide');
                  sorted += 1;
                  score += 100;
                  setBolts(S.bolts + 2);
                }
                k += 1;
                later(next, 900);
              }),
            );
          };
          row.appendChild(b);
        });
        stage.appendChild(card);
        if (k === 0) say('Deuxième partie : le tri. Linéaire, ou pas ? Puis la raison.');
      };
      next();
    }
    /**
     * PART 3 — ONE FULL PROBLEM, WRITTEN: the opening question of the evening (`express.hook`) comes back as a brevet
     * exercise — the function, an image, an antecedent, the sentence —, then he answers it again: the end card shows
     * his answer by instinct beside this one.
     */
    /** Parts 2 and 3 are a stage like a place: their own tape, so he comes back to the sort or the problem he left. */
    function written() {
      const back = K.tapeOf('rush', resume);
      sortPart();
      if (back) K.playBack();
    }
    function problemPart() {
      stage.innerHTML = '';
      const H = X.hook;
      if (!H) {
        end();
        return;
      }
      const card = el(`<div class="lx-card lx-card--center lx-final" data-lx-card="rush-problem">
        ${head(3, 'le problème de ce soir')}
        <p class="lx-final__lead">📻 La question du début de soirée revient. Cette fois, tu peux la prouver.</p></div>`);
      const copy = brevetCopy(H.problem, (firstTry) => {
        if (firstTry) {
          learn.ok('modeliser', 'write');
          score += 200;
        }
        // line 4 of his copy (« Donc le vélo arrive à temps ») IS his answer of the evening: it is not asked a second
        // time (owner, 2026-12-08: « but I already answered ? »). The copy is only accepted once right, so it is proved.
        S.learn = L.closed(S.learn, H.right);
        write();
        sfx.great();
        say(H.closeRight, 'good');
        afterVoice(end, 1600);
      });
      card.appendChild(copy);
      stage.appendChild(card);
      say('Troisième partie : le problème du début de soirée. Rédige-le comme au brevet.');
      later(() => copy.querySelector('input')?.focus(), 120);
    }
    /** PART 1 — the orders on the road, from the one he had reached. */
    function tour() {
      stage.appendChild(el(`<div class="lx-combo" data-lx-combo>×${mult}<small>${R.fr(score)} pt</small></div>`));
      let missed = was?.missed ?? false; // his last first try was wrong
      const from = was?.i ?? 0;
      let tried = was?.tried ?? -1; // the last order he answered
      if (from >= Q.kinds.length) {
        written();
        return;
      }
      for (let i = 0; i < from; i += 1) gen(); // the orders already delivered
      const keep = (i) => {
        S.where.runs.rush = { id: 'rush', i, firsts: [], tried, mult, score, right, missed };
        write();
      };
      run = parcelRun({
        segment: 'rush',
        from,
        count: Q.kinds.length,
        item: () => {
          const w = gen();
          // its line: the lesson records one for every question the round can deal (owner, 2026-12-07: « the
          // questions of la dernière tournée are not being read »)
          return {
            q: w.q,
            voice: V.byScreen.get(w.q),
            gates: w.o.map((text, k) => ({ text, right: k === w.a, why: w.why[k] })),
          };
        },
        counter: (i) => `Commande ${i + 1} / ${Q.kinds.length}`,
        onAnswer: (i, ok, g) => {
          const c = stage.querySelector('[data-lx-combo]');
          // only his first try scores; after a miss he keeps choosing until he catches the right parcel
          const again = tried === i;
          tried = i;
          if (again) {
            keep(ok ? i + 1 : i);
            say(ok ? 'Trouvé ! Commande livrée.' : g.why, ok ? 'good' : 'bad');
            return;
          }
          if (ok) {
            // a first-try parcel feeds its skill (the form « choose »)
            if (Q.keys?.[Q.kinds[i]]) learn.ok(Q.keys[Q.kinds[i]], 'choose');
            // decision 6: the multiplier grows with his right answers and never comes down; « Rebond » after a miss
            right += 1;
            const gain = R.rushGain(right, missed);
            mult = gain.mult;
            score += gain.points;
            setBolts(S.bolts + gain.mult);
            if (missed) badge('rebond');
            say(missed ? 'Rebond ! +50 pt' : mult >= 2 ? `🔥 Multiplicateur ×${mult} !` : 'Livré !', 'good');
            missed = false;
          } else {
            missed = true;
            say(g.why, 'bad');
          }
          keep(ok ? i + 1 : i);
          c.innerHTML = `×${mult}<small>${R.fr(score)} pt</small>`;
          c.classList.remove('is-pop');
          void c.offsetWidth;
          c.classList.add('is-pop');
        },
        onEnd: written,
      });
    }
    function end() {
      ask('');
      say('');
      // the stars come from the four skills (two different forms each), not from a raw count (the plan, « la fin »)
      K.done('rush');
      S.learn = L.finished(S.learn, L.dayOf());
      const stars = L.starsOf(S.learn, KEYS);
      S.stars = Math.max(S.stars, stars);
      S.best = Math.max(S.best, score);
      S.finished = true;
      S.stage = R.SEGMENTS.length - 1;
      write();
      if (right === Q.kinds.length && sorted === (Q.sort ?? []).length) badge('sansfaute');
      route('rush');
      endScreen(stars, right, score);
    }
    return {
      id: 'rush',
      run: true,
      still: () => true,
      // a test's handle: straight to the sort (2) or to the written problem (3)
      part: (n) => (n === 2 ? sortPart() : problemPart()),
      enter() {
        route('rush');
        world.lane = 2;
        world.target = 0;
        setLand('rush', HX + 240);
        if (was) {
          tour();
          return;
        }
        // its card is what Zéro reads (`rush-intro`): its words light up, the keys' help apart
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="rush-intro" data-lx-read="rush-intro">
          <div class="lx-card__tag">🏁 ${Q.title}</div>
          <h2>Trois parties, au format du brevet</h2>
          <p><b>1.</b> ${Q.kinds.length} commandes sur la route · <b>2.</b> le tri : linéaire ou pas · <b>3.</b> le problème de ce soir, rédigé.</p>
          <p>Tout ce que tu as découvert ce soir. Tes bonnes réponses font grimper le multiplicateur — il ne redescend jamais.</p>
          <p class="lx-card__calm">⏳ Rien n’est chronométré : prends le temps de réfléchir, comme le jour du brevet.</p>
          ${runHelp}</div>`);
        const b = button('Je pars pour la tournée ▶', 'rush-start', 'lx-btn--go');
        card.appendChild(b);
        stage.appendChild(card);
        // the big card's words, said; Zéro's card carries the ⏸ / 🔁 of that reading
        say('🏁 Prêt pour la dernière tournée ?', '', { voice: ['rush-intro'] });
        b.onclick = () => {
          sfx.whoosh();
          stage.innerHTML = '';
          tour();
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => {
        run?.leave();
        frame.classList.remove('is-end');
      },
    };
  };

  /**
   * What the end card says of HIS evening (the plan, « la fin de soirée »): the opening question's two answers side by
   * side, the mistakes he repaired shown as wins, and ONE advice — the single most useful thing to do next.
   */
  const endNotes = () => {
    const H = X.hook;
    const KEYS = Object.keys(X.windows);
    const lines = [];
    if (H && S.learn.opening && S.learn.closing)
      lines.push(
        `<p data-lx-end-hook>📻 « Tu y seras à temps ? » — au départ : <b>${H.labels[S.learn.opening]}</b> · ce soir : <b>${H.labels[S.learn.closing]}</b>${S.learn.closing === H.right ? ' ✓ prouvé' : ''}</p>`,
      );
    const mended = L.familiesMet(S.learn).filter((f) => f.repaired > 0);
    if (mended.length)
      lines.push(
        `<p data-lx-end-mended>🔧 Réparé ce soir : ${mended.map((f) => `<b>${X.families[f.id].icon} ${X.families[f.id].name}</b>`).join(' · ')}</p>`,
      );
    const adv = L.adviceOf(S.learn, KEYS);
    const place = adv.kind === 'redo' && ROUTE.find((r) => X[PART_OF[r.id]]?.key === adv.key);
    lines.push(
      `<p data-lx-end-advice="${adv.kind}">💡 Ton conseil : ${
        place
          ? `repasse par <b>${place.icon} ${place.name}</b> — « ${X.windows[adv.key].title} » n’est pas encore réussi.`
          : adv.kind === 'train'
            ? 'tes quatre fenêtres sont solides : entraîne-toi au format du brevet.'
            : 'reviens demain pour <b>la tournée du lendemain</b> (3 minutes) : elle rend tes fenêtres solides.'
      }</p>`,
    );
    return `<div class="lx-end__notes">${lines.join('')}</div>`;
  };

  /** THE END OF THE EVENING: his stars, the four windows he opened (one click reopens each), then what next. */
  const endScreen = (stars, right, score) => {
    world.target = 60;
    if (world.boost > 0) {
      world.boost = 0;
      paintSpeed();
    }
    stage.innerHTML = '';
    const card = el(`<div class="lx-card lx-card--center lx-end" data-lx-card="end">
      <div class="lx-card__tag">🌙 Fin de la soirée</div>
      <div class="lx-stars">${[0, 1, 2].map((k) => `<span class="${k < stars ? 'is-on' : ''}" style="animation-delay:${k * 0.2}s">★</span>`).join('')}</div>
      <div class="lx-end__stats"><span><b>${right} / ${X.rush.kinds.length}</b> commandes</span><span><b>${R.fr(score)}</b> pt</span><span><b>⚡ ${R.fr(S.bolts)}</b> éclairs</span></div>
      <div class="lx-badges" data-lx-badges>${BADGES.map((b) => `<span class="${S.badges.includes(b.id) ? 'is-on' : ''}" data-lx-badge="${b.id}" title="${b.name} — ${b.how}"><i>${b.icon}</i><small>${b.name}</small></span>`).join('')}</div>
      ${endNotes()}
      <p class="lx-end__lead">Les 4 fenêtres de la leçon — clique pour en revoir une :</p>
      <div class="lx-keys4">${Object.entries(X.windows)
        .map(
          ([k, w]) =>
            `<button data-lx-end-key="${k}"><span class="lx-keys4__icon">${w.icon}</span><b>${tex(w.title)}</b><em>${tex(`$${w.short ?? w.formula}$`)}</em>${L.barsOf(L.levelOf(S.learn, k))}</button>`,
        )
        .join('')}</div>
    </div>`);
    card.querySelectorAll('[data-lx-end-key]').forEach((b) => {
      b.onclick = () => fiche(b.dataset.lxEndKey);
    });
    const row = el('<div class="lx-row lx-row--center"></div>');
    const again = button('Refaire la tournée ↻', 'rush-again');
    const train = button('S’entraîner pour le brevet 🎓', 'end-train');
    const home = button('Terminer la leçon ▶', 'end-home', 'lx-btn--go');
    row.append(again, train, home);
    card.appendChild(row);
    stage.appendChild(card);
    sfx.great();
    burst(FW() / 2, 200, '', true);
    confetti(90);
    world.pose = 16; // a wheelie of honour
    // fireworks over the street, beside the card, as long as it is up
    const sky = $('[data-lx-fireworks]');
    const boom = () => {
      if (!card.isConnected) return;
      const x = rand() < 0.5 ? 30 + rand() * 150 : FW() - 180 + rand() * 150;
      sky.insertAdjacentHTML(
        'beforeend',
        firework(x, 110 + rand() * 250, ['#ffd25e', '#ff8fb1', '#7ec8ff', '#b9f2c9', '#fff'][Math.floor(rand() * 5)]),
      );
      const g = sky.lastElementChild;
      later(() => g.remove(), 1300);
      if (!modal.classList.contains('is-on')) sfx.boom();
      later(boom, 500 + rand() * 900);
    };
    later(boom, 400);
    // his card goes down to the road: on the end card it would sit on the card's corner
    frame.classList.add('is-end');
    say('Fin de la soirée ! Tout le quartier est livré. Clique sur une fenêtre pour revoir la leçon.');
    again.onclick = () => go(rushScene());
    train.onclick = () => opts.onNext?.(X.training);
    home.onclick = () => opts.onExit?.();
  };

  // ───────────────────────── a place done: its order slip ─────────────────────────
  /** A place done: its module marked, the save moved on, and the ride to the next place. */
  function finish(segment) {
    const module = X[PART_OF[segment]]?.module;
    if (Number.isInteger(module)) opts.onModule?.(module);
    K.done(segment);
    S.stage = Math.max(S.stage, R.SEGMENTS.indexOf(segment) + 1);
    const isNew = !S.orders.includes(segment);
    if (isNew) S.orders.push(segment);
    write();
    delivered(segment, isNew);
  }
  function depart(segment) {
    const nextId = R.SEGMENTS[R.SEGMENTS.indexOf(segment) + 1];
    if (!nextId) return;
    go(rideScene(nextId));
  }
  /**
   * AN ORDER DELIVERED: the evening is a round of deliveries, and each place done is one — the order's slip
   * (`express.orders`), the round's book where its stamp falls, a tip the first time, then « En route » to the next
   * stop. He leaves when he chooses: nothing here goes on by itself.
   */
  function delivered(segment, isNew) {
    const order = X.orders?.[segment] ?? {};
    const here = ROUTE.find((x) => x.id === segment);
    const nextR = ROUTE.find((x) => x.id === R.SEGMENTS[R.SEGMENTS.indexOf(segment) + 1]);
    const tip = isNew ? 5 : 0;
    ask('');
    say('');
    const card = el(`<div class="lx-card lx-card--center lx-order" data-lx-card="delivered">
      <div class="lx-card__tag">📦 Commande n° ${PLACES.indexOf(segment) + 1} / ${PLACES.length}</div>
      <h2>${tex(order.title ?? here.name)}</h2>
      ${order.note ? `<p>${tex(order.note)}</p>` : ''}
      <div class="lx-carnet" data-lx-carnet>${PLACES.map((id) => {
        const p = ROUTE.find((x) => x.id === id);
        const done = S.orders.includes(id);
        return `<span class="${done ? 'is-done' : ''}${id === segment ? ' is-new' : ''}" data-lx-order="${id}"><i>${p.icon}</i><small>${p.name}</small>${done ? '<b>LIVRÉ</b>' : ''}</span>`;
      }).join('')}</div>
      ${tip ? `<p class="lx-order__tip">Pourboire du client : <b>+${tip} ⚡</b></p>` : ''}
    </div>`);
    const goBtn = button(`En route : ${nextR.icon} ${nextR.name} ▶`, 'deliver-go', 'lx-btn--go');
    card.appendChild(goBtn);
    stage.appendChild(card);
    later(() => {
      sfx.stamp();
      shake(card.querySelector('.is-new'));
      confetti(50);
      cheer('good');
      if (tip) setBolts(S.bolts + tip);
      if (PLACES.every((id) => S.orders.includes(id))) badge('livreur');
    }, 620);
    goBtn.onclick = () => {
      if (goBtn.disabled) return;
      goBtn.disabled = true;
      sfx.whoosh();
      iris(FW() / 2, 420, () => depart(segment));
    };
  }

  /**
   * THE OUTINGS (the plan of 2026-12-07, « les tournées du lendemain »): on later days — 1, 3, 7 and 21 days after the
   * evening (`learning.js › OUTING_DAYS`) — three minutes on the road, five mixed questions of the lesson, one more of
   * his weakest skill. A skill whose questions he all gets right at his first try becomes « solide »: the third bar
   * fills here and nowhere else. A missed day costs nothing: the outing simply waits. `today()` is the real day; a
   * test moves it (`__lx.day(n)`).
   */
  let dayShift = 0;
  const today = () => L.dayOf() + dayShift;
  const OUTING_KINDS = {
    lineaire: ['image', 'reconnaitre'],
    droite: ['point'],
    coefficient: ['coefficient'],
    modeliser: ['antecedent'],
  };
  const outingScene = (k) => {
    const KEYS = Object.keys(X.windows);
    // five questions: one per skill, one more of the skill he knows least (the first of them when all are level)
    const weak = [...KEYS].sort((p, q) => L.levelOf(S.learn, p) - L.levelOf(S.learn, q))[0];
    const plan = [...KEYS.map((key) => [key, OUTING_KINDS[key][0]]), [weak, OUTING_KINDS[weak].at(-1)]];
    const gen = runOf(
      X.rush.generators,
      plan.map(([, kind]) => [kind, { key: kind }]),
      rand,
    );
    const firsts = plan.map(() => false);
    let run = null;
    function end() {
      ask('');
      const rightKeys = KEYS.filter((key) => plan.every(([pk], i) => pk !== key || firsts[i]));
      S.learn = L.outingDone(S.learn, today(), rightKeys);
      write();
      const next = L.nextOutingDay(S.learn);
      stage.innerHTML = '';
      const card = el(`<div class="lx-card lx-card--center lx-outing" data-lx-card="outing-end">
        <div class="lx-card__tag">🌅 ${L.OUTING_NAMES[k]}</div>
        <h2>${rightKeys.length === KEYS.length ? 'Tout est solide !' : `${rightKeys.length} fenêtre${rightKeys.length > 1 ? 's' : ''} sur ${KEYS.length} devien${rightKeys.length > 1 ? 'nent' : 't'} solide${rightKeys.length > 1 ? 's' : ''}`}</h2>
        <div class="lx-keys4">${Object.entries(X.windows)
          .map(
            ([key, w]) =>
              `<button data-lx-end-key="${key}"><span class="lx-keys4__icon">${w.icon}</span><b>${tex(w.title)}</b>${L.barsOf(L.levelOf(S.learn, key))}</button>`,
          )
          .join('')}</div>
        <p class="lx-card__calm" data-lx-outing-next>${
          next === null
            ? 'C’était la dernière tournée : tu es prêt pour le brevet.'
            : `Prochaine tournée dans ${next - today()} jour${next - today() > 1 ? 's' : ''}. Une fenêtre pas encore solide ? Un clic la rouvre.`
        }</p></div>`);
      card.querySelectorAll('[data-lx-end-key]').forEach((b) => {
        b.onclick = () => fiche(b.dataset.lxEndKey);
      });
      const home = button('Terminer ▶', 'outing-home', 'lx-btn--go');
      card.appendChild(home);
      stage.appendChild(card);
      sfx.great();
      confetti(60);
      say('Tournée terminée. Ce que tu retrouves après quelques jours, tu le sais vraiment.', 'good');
      home.onclick = () => (opts.onExit ? opts.onExit() : go(intro()));
    }
    return {
      id: 'outing',
      run: true,
      hour: [0, 1.5],
      enter() {
        route('rush');
        world.lane = 2;
        world.target = 0;
        setLand('check', HX + 240);
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="outing-intro">
          <div class="lx-card__tag">🌅 ${L.OUTING_NAMES[k]}</div>
          <h2>Trois minutes, ${plan.length} questions</h2>
          <p>Les idées de la soirée, mélangées. Une fenêtre dont tu retrouves tout du premier coup devient <b>solide</b>.</p>
          <p class="lx-card__calm">⏳ Rien n’est chronométré.</p>${runHelp}</div>`);
        const b = button('En route ▶', 'outing-start', 'lx-btn--go');
        card.appendChild(b);
        stage.appendChild(card);
        say('Une tournée t’attend : cinq questions de la soirée, pour voir ce qui est resté.');
        b.onclick = () => {
          audio();
          sfx.whoosh();
          stage.innerHTML = '';
          run = parcelRun({
            segment: 'rush',
            count: plan.length,
            item: () => {
              const w = gen();
              return {
                q: w.q,
                voice: V.byScreen.get(w.q),
                gates: w.o.map((text, n) => ({ text, right: n === w.a, why: w.why[n] })),
              };
            },
            counter: (i) => `Question ${i + 1} / ${plan.length}`,
            onAnswer: (i, ok, g, tries) => {
              if (tries === 1) firsts[i] = ok;
              say(ok ? (tries === 1 ? 'Livré !' : 'Trouvé ! Commande livrée.') : g.why, ok ? 'good' : 'bad');
            },
            onEnd: end,
          });
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => run?.leave(),
    };
  };

  /**
   * L’ACCROCHE (the plan of 2026-12-07): before the check-up, the depot radios one real problem of the night; he
   * answers by instinct — yes, no, I do not know yet. No mark, nothing judged. The same problem closes the last round,
   * written as at the brevet, and the end card shows both answers.
   */
  const hookScene = () => ({
    id: 'hook',
    hour: [0, 1.5],
    run: true, // Zéro's card stands on the left, beside the radio's card
    enter() {
      const H = X.hook;
      route('check');
      world.target = 0;
      setLand('check', 210);
      const card = el(`<div class="lx-card lx-card--center lx-hook" data-lx-card="hook">
        <div class="lx-card__tag">${H.radio}</div>
        <h2>${tex(H.ask)}</h2>
        <p class="lx-card__calm">${tex(H.lead)}</p>
        <div class="lx-row lx-row--center" data-lx-hook-row></div></div>`);
      const row = card.querySelector('[data-lx-hook-row]');
      H.answers.forEach(([id, label]) => {
        const b = button(label, `hook-${id}`);
        b.onclick = () => {
          if (row.dataset.done) return;
          row.dataset.done = '1';
          audio();
          sfx.tap();
          b.classList.add('is-on');
          row.querySelectorAll('button').forEach((q) => (q.disabled = true));
          S.learn = L.opened(S.learn, id);
          write();
          say(H.after, 'good');
          afterVoice(() => go(checkScene()), 1500);
        };
        row.appendChild(b);
      });
      stage.appendChild(card);
      say(H.ask);
    },
  });

  const intro = () => ({
    id: 'intro',
    lanes: true,
    hour: [S.finished ? 0 : hourOf(R.SEGMENTS[S.stage]), 0],
    enter() {
      world.target = 0;
      route(R.SEGMENTS[S.stage]);
      setLand(S.finished ? 'check' : R.SEGMENTS[S.stage], 210);
      const resume = S.stage > 0 && !S.finished;
      const from = K.left(); // the stop he was in: he comes back to the very step he left
      const card = el(`<div class="lx-title" data-lx-card="intro">
        <div class="lx-title__logo"><b>LIGNE</b><i>EXPRESS</i></div>
        <p class="lx-title__lesson">${tex(lesson.text?.title ?? '')}</p>
        <p class="lx-title__sub">${X.subtitle}</p>
        <p class="lx-title__hello">${tex(X.hello)}</p>
        <div class="lx-look" data-lx-look><span class="lx-look__label">Ton vélo</span>
          <span class="lx-look__set">${BIKE_COLORS.map((c) => `<button class="lx-swatch" data-lx-color="${c.id}" title="${c.name}" style="--c:${c.c}" aria-label="Couleur ${c.name}"></button>`).join('')}</span>
          <span class="lx-look__label">Casque</span>
          <span class="lx-look__set">${HELMETS.map((h) => `<button class="lx-helmet" data-lx-helmet="${h.id}" title="${h.name}" aria-label="Casque ${h.name}"><svg viewBox="-40 -140 90 60" aria-hidden="true"><circle cx="2" cy="-98" r="22" fill="#eef3ff" stroke="#16203d" stroke-width="3"/>${helmet(h.id)}</svg></button>`).join('')}</span>
        </div>
      </div>`);
      // decision 2: one free choice of colour and helmet, on the bike he rides behind the card
      const paintLook = () => {
        card.querySelectorAll('[data-lx-color]').forEach((b) => {
          b.classList.toggle('is-on', b.dataset.lxColor === S.look.color);
          b.setAttribute('aria-pressed', String(b.dataset.lxColor === S.look.color));
        });
        card.querySelectorAll('[data-lx-helmet]').forEach((b) => {
          b.classList.toggle('is-on', b.dataset.lxHelmet === S.look.helmet);
          b.setAttribute('aria-pressed', String(b.dataset.lxHelmet === S.look.helmet));
        });
      };
      card.querySelectorAll('[data-lx-color], [data-lx-helmet]').forEach((b) => {
        b.onclick = () => {
          sfx.tap();
          if (b.dataset.lxColor) S.look.color = b.dataset.lxColor;
          else S.look.helmet = b.dataset.lxHelmet;
          city.paintBike();
          paintLook();
          write();
        };
      });
      paintLook();
      const row = el('<div class="lx-row lx-row--center"></div>');
      const startId = S.finished ? 'check' : R.SEGMENTS[S.stage];
      const label = from
        ? `Reprendre : ${from.name} ▶`
        : S.finished
          ? 'Rejouer la soirée ▶'
          : resume
            ? `Reprendre : ${ROUTE.find((r) => r.id === startId).name} ▶`
            : 'C’est parti ▶';
      const start = button(label, 'start', 'lx-btn--go lx-btn--big');
      row.appendChild(start);
      if (S.finished) {
        const rush = button(`${X.rush.title} 🏁`, 'start-rush');
        row.appendChild(rush);
        rush.onclick = () => {
          audio();
          go(rushScene());
        };
      }
      // an outing waits (a later day): it comes first on the card; else the day of the next one is said
      const due = S.finished ? L.outingDue(S.learn, today()) : -1;
      const nextDay = S.finished ? L.nextOutingDay(S.learn) : null;
      if (due >= 0) {
        const out = button(`🌅 ${L.OUTING_NAMES[due]} · 3 min ▶`, 'start-outing', 'lx-btn--go lx-btn--big');
        row.prepend(out);
        start.classList.remove('lx-btn--go', 'lx-btn--big');
        out.onclick = () => {
          audio();
          sfx.whoosh();
          go(outingScene(due));
        };
        card.insertAdjacentHTML(
          'beforeend',
          '<p class="lx-title__outing" data-lx-outing-due>Une tournée t’attend : elle rend tes fenêtres <b>solides</b>.</p>',
        );
      } else if (nextDay !== null) {
        const n = nextDay - today();
        card.insertAdjacentHTML(
          'beforeend',
          `<p class="lx-title__outing" data-lx-outing-wait>🌅 ${L.OUTING_NAMES[S.learn.outings.length]} : dans ${n} jour${n > 1 ? 's' : ''}.</p>`,
        );
      }
      card.appendChild(row);
      stage.appendChild(card);
      start.onclick = () => {
        audio();
        sfx.whoosh();
        if (from) K.open(from.id, { resume: true });
        else if (startId === 'check') go(S.learn.opening === null && X.hook ? hookScene() : checkScene());
        else go(rideScene(startId));
      };
    },
    // a hop on the title card: he tries his bike before the evening starts
    update(dt) {
      if (world.jumpY <= 0 && hopV <= 0) return;
      hopV -= GRAVITY * dt;
      world.jumpY = Math.max(0, world.jumpY + hopV * dt);
      if (world.jumpY <= 0) {
        hopV = 0;
        world.sq = 0.24;
        puff(world.x, world.laneY);
      }
    },
    key(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (world.jumpY <= 0 && hopV <= 0 && !e.repeat) {
          hopV = JUMP;
          world.sq = -0.2;
          sfx.jump();
        }
        return;
      }
      laneKeys(e);
    },
    leave() {
      hopV = 0;
    },
  });

  let hopV = 0;

  return {
    scenes: {
      intro,
      hook: hookScene,
      check: checkScene,
      borne: place(borneScene),
      gps: place(gpsScene),
      convoi: place(convoyScene),
      crepe: place(crepeScene),
      // the depot delivers nothing: the music keeps the road's level there
      depot: place(depotScene, { quiet: false }),
      rush: rushScene,
    },
    badge,
    route,
    /**
     * « L’ATELIER EXPRESS » (owner, 2026-12-07, the plan's diagnosis): the repair of a mistake family, over the evening
     * like a window — the world waits, the card closes on its right choice (`repairs.js`).
     */
    repair: {
      can: canRepair,
      card: (kit, p, done) => {
        const card = repairCard(kit, p, () => {
          done();
          badge('reparation');
          say('Réparé ! Reprends là où tu en étais.', 'good');
        });
        say('Atelier express : on répare ça ensemble. Glisse sur le pack, minute après minute.');
        return card;
      },
    },
    // a test's handles in development (`e2e/ligne-express.mjs`), beside the runner's own
    hooks: {
      rushPart: (n) => K.scene()?.part?.(n),
      // the outings' day, moved by a test: `n` days after today
      day: (n) => {
        dayShift = n;
      },
      station: () => K.scene()?.station?.() ?? null,
      repair: () => modal.querySelector('[data-lx-repair]'),
      // straight to a place's delivery, to the last card (a walk's shortcuts — never a student's path)
      deliver: (id) => finish(id),
      end: (stars = 3, right = 8, score = 2000) => {
        V.touch();
        go({ id: 'rush', run: true, enter() {}, leave: () => frame.classList.remove('is-end') });
        endScreen(stars, right, score);
      },
      eve: () => city.eveNow(),
      land: () => (city.land.g ? Math.round(city.land.x) : null),
    },
  };
}

/** THE SPEC kit2d's runner plays (`kit2d/world2d.js`, its head comment names each key). */
const SPEC = {
  id: 'ligne-express',
  prefix: 'lx',
  storyKey: 'express',
  sounds: 'ligne-express',
  recorded: () => RECORDED,
  sfx: ({ tone, play, powder }) => ({
    turbo: () => {
      play('whoosh', () => tone(392, 0.3, 'sawtooth', 0.045, 0, 600), 0.75);
      play('reward', () => {}, 1.25);
    },
    stamp: () => {
      play('bump', () => tone(110, 0.16, 'square', 0.09, 0, -50));
      play('stomp', () => tone(180, 0.1, 'square', 0.06));
    },
    boom: () =>
      play('boom', () => tone(90 + Math.random() * 60, 0.5, 'sine', 0.05, 0, -40), 0.85 + Math.random() * 0.3),
    tick: () => tone(1200, 0.03, 'square', 0.02),
    charge: (p) => tone(300 + p * 6, 0.05, 'sine', 0.03),
    // flour, not water (owner, 2026-12-08: « a water sound that does not look like farine »): a dry, soft puff
    pour: () => play('pour', () => powder(0.2, 1500, 0.11)),
    up: () => tone(520, 0.12, 'triangle', 0.05, 0, 300),
    down: () => tone(520, 0.12, 'triangle', 0.05, 0, -200),
  }),
  art: { face: () => zeroBody('', { legs: false }) },
  scripts: SCRIPTS,
  route: (X) => ROUTE.map((r) => ({ ...r, key: X[PART_OF[r.id]]?.key })),
  hourOf: (i) => i,
  map: {
    spots: SPOTS,
    title: '🗺️ Le plan de la soirée',
    notes: { student: 'Reviens quand tu veux sur une étape déjà faite. Les trois barres : découvert, réussi, solide.' },
  },
  words: {
    plan: 'Le plan de la soirée',
    locked: 'Cette fenêtre s’ouvrira quand tu l’auras vécue, plus loin dans la soirée.',
    noFoes:
      'Pas de plots ni de grignoteurs dans le check-up et la dernière tournée : il suffit d’attraper le colis de ta réponse.',
  },
  // the depot of the crossroads is the couriers' depot he left at the start of the evening
  landmarkOf: (id) => landmark(id === 'depot' ? 'check' : id),
  labOf,
  moodCheers: true,
  holdBrakes: true,
  // decision 2: his bike's colour and helmet; the best score of the last round; the badges; the orders delivered
  save: (old) => ({
    best: old?.best ?? 0,
    look: {
      color: BIKE_COLORS.some((c) => c.id === old?.look?.color) ? old.look.color : BIKE_COLORS[0].id,
      helmet: HELMETS.some((h) => h.id === old?.look?.helmet) ? old.look.helmet : HELMETS[0].id,
    },
    badges: Array.isArray(old?.badges) ? old.badges.filter((b) => BADGES.some((x) => x.id === b)) : [],
    orders: Array.isArray(old?.orders) ? old.orders.filter((o) => R.SEGMENTS.includes(o)) : [],
  }),
  own: eveningOf,
};

export const mountExpress = (host, lesson, opts) => mountWorld2d(host, lesson, opts, SPEC);
