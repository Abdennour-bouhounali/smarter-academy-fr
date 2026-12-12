/**
 * « Le globe des correspondants » — place 3, « L’expo » (P3: a point of given latitude and longitude placed). The
 * exhibition hall: the inflatable globe (R = 50 cm) in its frame — a meridian ARCH swung round it, its foot on a floor
 * ring graduated from Greenwich (E and O, 180 behind), and a parallel RING that slides up and down the arch. The pin goes
 * where the ring crosses the arch. The card beside is their twin: typing moves them, moving them writes it.
 * VIVRE: the pen pals' letters pinned — Nouméa, then Papeete, Dakar, Québec — Anouk sees Nouméa and Papeete side by
 * side, one E and one O. DIRE (two choices), PRÉVOIR (unsigned letters: the quarter by eye, then the pin; a miss deals a
 * new letter), VARIER (the ship on Québec's parallel and Dakar's meridian; the trap — 166° E and 166° O « at the two
 * ends »; Basile's 166 − 150 and the arch swung across 180°), ÉCRIRE (the copy), then the window « placer ».
 */
import {
  V3,
  archMarks,
  archSvg,
  floorSvg,
  globeSvg,
  hallDecor,
  latText,
  lonGap,
  lonText,
  pinSvg,
  ringSlideSvg,
  round,
  unproj,
  view3,
  who,
  wrap,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, beats, clearVerdict, coordCard, scene, signedOf, slide } from './common';

const GROUND = 700;
const HIS = '#f08a24';
const BLUE = '#3b6cf6';
const ptText = ([la, lo]) => `(${latText(la)} ; ${lonText(lo)})`;
const letterOf = ([la, lo]) => `${latText(la)} et ${lonText(lo)}`;
const quarter = ([la, lo]) => `${la >= 0 ? 'n' : 's'}${lo >= 0 ? 'e' : 'o'}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.expo;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: hallDecor() });
    const { sh } = sc;
    const st = {
      view: 'globe',
      lon0: S.start,
      lat: 0,
      live: false, // the arch and the ring answer his hand
      pins: [], // [{ at, color, label }]
      litFrom: null, // the floor ring lit from that longitude to the arch
      who: 'M. Dufresne',
      formula: '',
      card: null,
    };
    const v = () => view3(st.lon0);
    // what the walk reads (apps/web/e2e/pen-pal-globe.mjs)
    sh.view.gbState = () => ({
      view: st.view,
      lon0: st.lon0,
      lat: st.lat,
      live: st.live,
      pins: st.pins.map((p) => [p.at, p.label]),
      cx: V3.cx,
      cy: V3.cy,
      R: V3.R,
    });

    const paint = () => {
      const vv = v();
      let things = globeSvg(vv, { bold: true });
      things += floorSvg(vv, { from: st.litFrom });
      for (const p of st.pins) things += pinSvg(...p.at, vv, { color: p.color, label: p.label });
      // the ring's grip lies ON the arch: drawn after it, so his hand takes the grip
      things += archMarks(vv) + archSvg(vv) + ringSlideSvg(st.lat, vv);
      things += who(st.who, 80, GROUND) + zeroSvg(880, GROUND, 0.95);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 34, 'gb-formula');
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalNoumea, done: k > 0 },
          { text: T.goalThree, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── the arch swung, the ring slid: the card follows ──
    slide(ctx, sc, {
      live: (id) => st.live && (id === 'arch' || id === 'ring'),
      move: (id, p, start) => {
        if (id === 'arch') {
          if (p === start) st.from = st.lon0;
          st.lon0 = wrap(Math.round(st.from + (p[0] - start[0]) * 0.4));
        } else {
          const ll = unproj(V3.cx, p[1], v());
          st.lat = ll ? Math.max(-89, Math.min(89, Math.round(ll[0]))) : st.lat;
        }
        st.card?.set(st.lat, st.lon0);
        paint();
      },
    });

    /**
     * A pin to place: the arch and the ring live, the card their twin, « Épingler » judged on where HIS pin is. `o`: {
     * target, name, q, id, ev, onOk(first), onMiss?(his) — a prediction: a miss deals a new letter; no?(his) a sentence
     * of its own for a miss }.
     */
    const pinTask = (o) => {
      const [lat, lon] = o.target;
      let tries = 0;
      st.live = true;
      const box = coordCard(ctx, sh, {
        id: o.id,
        latLabel: T.latField,
        lonLabel: T.lonField,
        go: T.pinGo,
        onInput: () => {
          clearVerdict(ctx);
          // the twins: what he types moves the ring and the arch
          const his = signedOf(box.read());
          if (!his || Math.abs(his[0]) > 89 || Math.abs(his[1]) > 180) return;
          st.lat = his[0];
          st.lon0 = wrap(his[1]);
          paint();
        },
        onGo: () => {
          const read = box.read();
          const his = signedOf(read);
          if (!his) {
            ctx.sfx.bad();
            ctx.say(read.la === null || read.lo === null ? T.pinHow : T.chipsFirst, 'bad');
            return;
          }
          if (read.la > 90) return ctx.say(T.ruleLat, 'bad');
          if (read.lo > 180) return ctx.say(T.ruleLon, 'bad');
          st.lat = his[0];
          st.lon0 = wrap(his[1]);
          tries += 1;
          if (tries === 1 && o.ev) {
            ctx.evidence(true, KEY, lat + 90, his[0] + 90);
            ctx.evidence(true, KEY, lon + 180, wrap(his[1]) + 180);
          }
          const ok = his[0] === lat && wrap(his[1]) === wrap(lon);
          box.mark(ok);
          st.pins = st.pins.filter((p) => p.color !== HIS);
          if (ok) {
            box.lock();
            st.live = false;
            st.pins.push({ at: [lat, lon], color: BLUE, label: o.name ?? '' });
            ctx.sfx.good();
            ctx.sfx.drop?.();
            paint();
            o.onOk(tries === 1);
            return;
          }
          st.pins.push({ at: his, color: HIS, label: '' });
          paint();
          ctx.sfx.bad();
          let say;
          let family = null;
          if (read.la === Math.abs(lat) && read.lo === Math.abs(lon) && Math.sign(his[0]) !== Math.sign(lat)) {
            say = T.nsNo(read.ns);
            family = 'hemisphere';
          } else if (read.la === Math.abs(lat) && read.lo === Math.abs(lon)) {
            say = T.eoNo(read.eo);
            family = 'est-ouest';
          } else if (read.la === Math.abs(lon) && read.lo === Math.abs(lat)) {
            say = o.no?.(his) ?? T.otherNo(ptText(his));
            family = 'inverse';
          } else say = o.no?.(his) ?? T.otherNo(ptText(his));
          if (family) ctx.learn.miss(family, {});
          ctx.say(say, 'bad');
          if (o.onMiss) {
            box.lock();
            st.live = false;
            o.onMiss(his);
          }
        },
      });
      box.set(st.lat, st.lon0);
      const q = ctx.el(
        `<div class="gb-q k2-q" data-gb-q><p>${ctx.tex(o.q)}</p><small>${ctx.tex(T.pinHow)}</small></div>`,
      );
      sh.setDock(q, box.node);
      st.card = box;
      paint();
      return box;
    };

    /** A letter pinned: `name` the town (its photo), `done(first)`. */
    const letter = (town, id, done) =>
      pinTask({
        target: town.at,
        name: town.name,
        q: T.pinQ(letterOf(town.at)),
        id,
        ev: true,
        onOk: (once) => {
          if (once) ctx.learn.ok(KEY, 'choose');
          st.formula = `${town.name} : $(${Math.abs(town.at[0])}^\\circ\\,\\text{${town.at[0] < 0 ? 'S' : 'N'}} ; ${Math.abs(town.at[1])}^\\circ\\,\\text{${town.at[1] < 0 ? 'O' : 'E'}})$`;
          paint();
          ctx.say(T.pinOk(town.name), 'good');
          ctx.afterVoice(() => done(once), 600);
        },
      });

    // ── VIVRE: Nouméa, then three more letters ──
    const live = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.frame);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.noumea);
          ctx.afterVoice(() => {
            ctx.say(T.either);
            letter(S.letters[0], 'ex-noumea', () => {
              goals(1);
              ctx.say(T.three);
              ctx.afterVoice(() => {
                const one = (i) => {
                  if (i >= S.letters.length) {
                    st.litFrom = S.letters[0].at[1];
                    st.lon0 = S.letters[1].at[1];
                    paint();
                    ctx.say(T.neighbours);
                    ctx.afterVoice(() => {
                      st.litFrom = null;
                      goals(2);
                      next();
                    }, 500);
                    return;
                  }
                  letter(S.letters[i], `ex-${i}`, () => one(i + 1));
                };
                one(1);
              }, 300);
            });
          }, 300);
        }, 300);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.live = false;
      st.card = null;
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ex-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ex-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: an unsigned letter; the quarter by eye; the pin; a miss deals a new letter ──
    const predict = (next) => {
      let k = 0;
      st.view = 'predict';
      st.pins = [];
      st.formula = '';
      const deal = () => {
        const town = S.predict[k % S.predict.length];
        st.pins = st.pins.filter((p) => p.color !== HIS);
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: ctx.shuffle(T.estimate), id: `ex-est-${k}` }, (pick) => {
          const guessed = pick === quarter(town.at);
          pinTask({
            target: town.at,
            name: town.name,
            q: T.pinQ(letterOf(town.at)),
            id: `ex-pred-${k}`,
            ev: true,
            onOk: (once) => {
              if (once && guessed) ctx.learn.ok(KEY, 'predict');
              ctx.say(T.predOk(town.name), 'good');
              ctx.afterVoice(why, 600);
            },
            no: (his) => T.predNo(ptText(his)),
            onMiss: () =>
              ctx.afterVoice(() => {
                k += 1;
                deal();
              }, 1400),
          });
        });
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ex-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the ship — Québec's parallel, Dakar's meridian ──
    const ship = (next) => {
      st.view = 'ship';
      st.who = 'Anouk';
      st.pins = [S.letters[2], S.letters[3]].map((t) => ({ at: t.at, color: BLUE, label: t.name }));
      st.formula = '';
      paint();
      ctx.say(T.ship);
      ctx.afterVoice(
        () =>
          pinTask({
            target: [S.ship.lat, S.ship.lon],
            name: '⛵',
            q: T.shipQ,
            id: 'ex-ship',
            no: (his) => T.shipNo(ptText(his)),
            onOk: (once) => {
              if (once) ctx.learn.ok(KEY, 'reverse');
              st.formula = `$(${S.ship.lat}^\\circ\\,\\text{N} ; ${-S.ship.lon}^\\circ\\,\\text{O})$`;
              paint();
              ctx.say(T.shipOk, 'good');
              ctx.afterVoice(next, 800);
            },
          }),
        300,
      );
    };

    // ── VARIER: the trap — 166° E and 166° O « at the two ends of the globe » ──
    const trap = (next) => {
      st.view = 'trap';
      st.who = 'Sohan';
      const noumea = S.letters[0];
      st.pins = [{ at: noumea.at, color: BLUE, label: noumea.name }];
      st.lon0 = noumea.at[1];
      st.lat = noumea.at[0];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askEstimate(ctx, sh, { q: T.trapEstimateQ, choices: ctx.shuffle(T.trapEstimate), id: 'ex-trap' }, (pick) =>
          pinTask({
            target: [S.trap.lat, -S.trap.lon],
            name: '',
            q: T.trapPinQ,
            id: 'ex-trap-pin',
            onOk: () => {
              if (pick === 'non') ctx.learn.ok(KEY, 'decide');
              st.litFrom = S.trap.lon;
              st.formula = `$(180 - ${S.trap.lon}) + (180 - ${S.trap.lon}) = ${2 * (180 - S.trap.lon)}$`;
              paint();
              ctx.say(T.trapSay, 'good');
              ctx.afterVoice(next, 800);
            },
          }),
        );
      }, 300);
    };

    // ── VARIER: Basile's 166 − 150, the arch swung across 180° ──
    const basile = (next) => {
      st.view = 'basile';
      st.who = 'Basile';
      st.litFrom = null;
      const [noumea, papeete] = S.letters;
      st.pins = [noumea, papeete].map((t) => ({ at: t.at, color: BLUE, label: t.name }));
      st.lon0 = noumea.at[1];
      st.lat = noumea.at[0];
      st.formula = `$${S.basile.a} - ${S.basile.b} = ${S.basile.wrong}$`;
      paint();
      ctx.say(T.basile);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.basileQ, id: 'ex-basile', list: S.basileList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.basileOk, 'good');
            // the arch swings from Nouméa to Papeete, the short way, across 180°
            const from = noumea.at[1];
            const gap = lonGap(from, papeete.at[1]);
            st.litFrom = from;
            const n = gap;
            for (let i = 1; i <= n; i += 1)
              ctx.later(() => {
                st.lon0 = wrap(round(from + i, 3));
                st.lat = round(noumea.at[0] + ((papeete.at[0] - noumea.at[0]) * i) / n, 3);
                if (i === n) {
                  st.lat = papeete.at[0];
                  st.formula = `$(180 - ${S.basile.a}) + (180 - ${S.basile.b}) = ${gap}$`;
                }
                paint();
                if (i === n) {
                  ctx.afterVoice(() => {
                    ctx.say(T.swing, 'good');
                    ctx.afterVoice(next, 800);
                  }, 300);
                }
              }, i * 45);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.litFrom = null;
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, dire, predict, ship, trap, basile, ecrire]).start();
  },
};
