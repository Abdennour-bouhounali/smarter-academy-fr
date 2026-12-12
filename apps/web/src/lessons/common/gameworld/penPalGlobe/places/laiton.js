/**
 * « Le globe des correspondants » — place 2, « Le méridien de laiton » (P2: a point located by its latitude and its
 * longitude). The médiathèque's map room: M. Dufresne's desk globe (R = 15 cm) inside its graduated brass ring — the
 * ring is the meridian in front; the equator is graduated from Greenwich, E and O; two loupes ×4.
 * VIVRE: the globe turned by hand until a town is under the ring (it settles on the degree), then its card — the number
 * of the ring, from the equator, and N or S; the number of the equator under the ring, and E or O; four towns.
 * DIRE (two choices), PRÉVOIR (a town's name hidden under a tab: the quarter by eye, then the card; a miss deals a new
 * town), VARIER (the reverse — the ring set at 15° E: which town?; the trap — « (0° ; 0°) is Greenwich »; Basile's
 * card with the two numbers swapped), ÉCRIRE (the copy), then the window « coord ».
 */
import {
  V2,
  coordTex,
  equatorMarks,
  globeSvg,
  latAtRing,
  latText,
  lonGap,
  lonText,
  loupeSvg,
  pinSvg,
  ringSvg,
  ringY,
  roomDecor2,
  round,
  townSvg,
  unproj,
  view2,
  who,
  wrap,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, beats, clearVerdict, coordCard, scene, showGesture, signedOf, slide } from './common';

const GROUND = 690;
const HIS = '#f08a24';
const coordOf = ([la, lo]) => coordTex(la, lo);
const ptText = ([la, lo]) => `(${latText(la)} ; ${lonText(lo)})`;
const quarter = ([la, lo]) => `${la >= 0 ? 'n' : 's'}${lo >= 0 ? 'e' : 'o'}`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.laiton;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: roomDecor2() });
    const { sh } = sc;
    const st = {
      view: 'globe',
      lon0: S.start,
      turnLive: false,
      towns: [], // [{ name, at, hidden, lit }]
      lit: null, // the ring's degrees lit from the equator
      his: null, // his point, orange
      basile: null,
      zero: null, // the point (0 ; 0)
      loupe: { y: ringY(20, V2) },
      loupeEq: { x: V2.cx + 120 },
      loupesLive: false,
      who: 'M. Dufresne',
      formula: '',
      onTurnEnd: null,
      card: null,
    };
    const v = () => view2(st.lon0);
    const eqY = () => ringY(0, v());
    // what the walk reads (apps/web/e2e/pen-pal-globe.mjs)
    sh.view.gbState = () => ({
      view: st.view,
      lon0: st.lon0,
      turnLive: st.turnLive,
      towns: st.towns.map((t) => [t.name, t.hidden ? 'hidden' : t.lit ? 'lit' : 'shown']),
      his: st.his,
      lit: st.lit,
      cx: V2.cx,
      cy: V2.cy,
      R: V2.R,
    });

    const paint = () => {
      const vv = v();
      let things = globeSvg(vv, { bold: true });
      things += equatorMarks(vv);
      for (const t of st.towns)
        things += townSvg(...t.at, vv, { name: t.name, hidden: t.hidden, cls: t.lit ? 'is-lit' : '' });
      if (st.zero) things += pinSvg(0, 0, vv, { color: HIS, label: '(0 ; 0)' });
      if (st.basile) things += pinSvg(...st.basile, vv, { color: HIS, label: 'Basile' });
      if (st.his) things += pinSvg(...st.his, vv, { color: HIS });
      things += ringSvg(vv, { lit: st.lit });
      if (st.loupesLive) {
        things += loupeSvg(V2.cx + 150, st.loupe.y, latAtRing(st.loupe.y, vv), { what: 'ring', id: 'loupe' });
        const ll = unproj(st.loupeEq.x, eqY(), vv);
        things += loupeSvg(st.loupeEq.x, eqY() + 130, ll ? ll[1] : 0, { what: 'eq', id: 'loupeq' });
      }
      things += who(st.who, 820, GROUND) + zeroSvg(905, GROUND, 0.95);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 34, 'gb-formula');
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCayenne, done: k > 0 },
          { text: T.goalThree, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── the globe turned by hand; the loupes moved ──
    slide(ctx, sc, {
      live: (id) => (id === 'globe' && st.turnLive) || (['loupe', 'loupeq'].includes(id) && st.loupesLive),
      zone: (p) => (st.turnLive && Math.hypot(p[0] - V2.cx, p[1] - V2.cy) < V2.R ? 'globe' : null),
      move: (id, p, start) => {
        if (id === 'loupe') {
          st.loupe.y = Math.max(ringY(80, V2), Math.min(ringY(-60, V2), p[1]));
        } else if (id === 'loupeq') {
          st.loupeEq.x = Math.max(V2.cx - V2.R * 0.8, Math.min(V2.cx + V2.R * 0.8, p[0]));
        } else {
          if (p === start) st.from = st.lon0;
          // the surface follows his hand: what he pushes right goes right; it settles on the degree
          st.lon0 = wrap(Math.round(st.from - ((p[0] - start[0]) * 180) / Math.PI / V2.R));
        }
        paint();
      },
      end: (id) => id === 'globe' && st.onTurnEnd?.(),
    });

    /** He turns the globe until `lon` is under the ring (it settles there within a degree) → `done()`. */
    const turnTo = (lon, q, how, done) => {
      st.turnLive = true;
      showGesture(ctx, sh, q, how);
      st.onTurnEnd = () => {
        if (lonGap(st.lon0, lon) > 1) return;
        st.lon0 = lon;
        st.turnLive = false;
        st.onTurnEnd = null;
        ctx.sfx.drop?.();
        paint();
        done();
      };
    };

    /**
     * The card of a town under the ring: judged on HIS numbers and letters; his point drawn orange; a wrong card says
     * what is wrong with IT. `o`: { town, q, small, id, ev (send evidence), onOk(first), onMiss?(his) — a prediction:
     * a miss deals a new town }.
     */
    const card = (o) => {
      const [lat, lon] = o.town.at;
      let tries = 0;
      const box = coordCard(ctx, sh, {
        id: o.id,
        latLabel: T.latField,
        lonLabel: T.lonField,
        go: T.cardGo,
        onInput: () => clearVerdict(ctx),
        onGo: () => {
          const read = box.read();
          const his = signedOf(read);
          if (!his) {
            ctx.sfx.bad();
            ctx.say(read.la === null || read.lo === null ? T.cardHow : T.chipsFirst, 'bad');
            return;
          }
          if (read.la > 90) return ctx.say(T.ruleLat, 'bad');
          if (read.lo > 180) return ctx.say(T.ruleLon, 'bad');
          tries += 1;
          if (tries === 1 && o.ev) {
            ctx.evidence(true, KEY, lat + 90, his[0] + 90);
            ctx.evidence(true, KEY, lon + 180, his[1] + 180);
          }
          const ok = his[0] === lat && his[1] === lon;
          box.mark(ok);
          if (ok) {
            box.lock();
            st.his = null;
            ctx.sfx.good();
            paint();
            o.onOk(tries === 1);
            return;
          }
          st.his = his;
          paint();
          ctx.sfx.bad();
          let say;
          let family;
          if (read.la === Math.abs(lon) && read.lo === Math.abs(lat) && read.la !== read.lo) {
            say = T.swapNo(ptText(his), o.town.name);
            family = 'inverse';
          } else if (read.la === 90 - Math.abs(lat) && read.lo === Math.abs(lon)) {
            say = T.poleNo(read.la);
            family = 'pole';
          } else if (read.la === Math.abs(lat) && read.lo === Math.abs(lon)) {
            say = Math.sign(his[0]) !== Math.sign(lat) ? T.nsNo(read.ns, o.town.name) : T.eoNo(read.eo, o.town.name);
            family = 'hemisphere';
          } else say = T.otherNo(ptText(his), o.town.name);
          if (family) ctx.learn.miss(family, {});
          if (o.onMiss) {
            // a hidden town is never named: his point only, and a new town comes
            box.lock();
            ctx.say(T.predNo(ptText(his)), 'bad');
            o.onMiss(his);
            return;
          }
          ctx.say(say, 'bad');
        },
      });
      const q = ctx.el(
        `<div class="gb-q k2-q" data-gb-q><p>${ctx.tex(o.q)}</p><small>${ctx.tex(o.small ?? T.cardHow)}</small></div>`,
      );
      sh.setDock(q, box.node);
      box.fields[0].focus();
      st.card = box;
      return box;
    };

    /** A town read: turned under the ring, then its card. */
    const readTown = (name, first, done) => {
      const town = S.towns.find((t) => t.name === name);
      st.towns.push({ name, at: town.at });
      paint();
      turnTo(town.at[1], T.turnQ(name), T.turnHow, () => {
        ctx.say(T.under);
        st.loupesLive = true;
        paint();
        card({
          town,
          q: T.cardQ(name),
          id: `la-${name}`,
          ev: true,
          onOk: (once) => {
            if (once) ctx.learn.ok(KEY, 'read');
            st.lit = town.at[0];
            st.towns.find((t) => t.name === name).lit = true;
            st.formula = `${name} : ${coordOf(town.at)}`;
            paint();
            ctx.say(T.cardOk, 'good');
            ctx.afterVoice(() => {
              st.lit = null;
              done(first);
            }, 600);
          },
        });
      });
    };

    // ── VIVRE: Cayenne, then three more ──
    const live = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.round);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.cayenne);
          ctx.afterVoice(() => {
            readTown('Cayenne', true, () => {
              goals(1);
              ctx.say(T.three);
              ctx.afterVoice(() => {
                const rest = S.towns.slice(1).map((t) => t.name);
                const one = (i) => {
                  if (i >= rest.length) {
                    ctx.say(T.ringNamed);
                    ctx.afterVoice(() => {
                      ctx.say(T.eqNamed);
                      ctx.afterVoice(() => {
                        goals(2);
                        next();
                      }, 500);
                    }, 300);
                    return;
                  }
                  readTown(rest[i], false, () => one(i + 1));
                };
                one(0);
              }, 300);
            });
          }, 300);
        }, 300);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'la-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'la-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: a hidden town under the ring; the quarter by eye; the card; a miss deals a new town ──
    const predict = (next) => {
      let k = 0;
      st.view = 'predict';
      st.towns = [];
      st.loupesLive = true;
      const deal = () => {
        const town = S.predict[k % S.predict.length];
        st.towns = [{ name: town.name, at: town.at, hidden: true }];
        st.his = null;
        st.formula = '';
        // the world turns the globe to the hidden town
        const from = st.lon0;
        const gap = wrap(town.at[1] - from);
        for (let i = 1; i <= 12; i += 1)
          ctx.later(() => {
            st.lon0 = i === 12 ? town.at[1] : wrap(round(from + (gap * i) / 12, 3));
            paint();
            if (i < 12) return;
            askEstimate(ctx, sh, { q: T.estimateQ, choices: ctx.shuffle(T.estimate), id: `la-est-${k}` }, (pick) => {
              const guessed = pick === quarter(town.at);
              card({
                town,
                q: T.predCardQ,
                id: `la-pred-${k}`,
                ev: true,
                onOk: (once) => {
                  if (once && guessed) ctx.learn.ok(KEY, 'predict');
                  st.towns[0].hidden = false;
                  st.towns[0].lit = true;
                  paint();
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(why, 600);
                },
                onMiss: (his) => {
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1400);
                  return his;
                },
              });
            });
          }, i * 50);
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'la-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the ring set at the story's meridian ──
    const reverse = (next) => {
      st.view = 'reverse';
      st.his = null;
      st.towns = S.towns.map((t) => ({ name: t.name, at: t.at }));
      st.formula = `$${S.reverse.lon}^\\circ\\,\\text{E}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.turnLive = true;
        const set = ctx.button(T.setBtn, 'la-set', 'k2-btn--go');
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        sh.dock.append(set);
        set.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          if (st.lon0 !== S.reverse.lon) {
            ctx.sfx.bad();
            ctx.learn.miss('hemisphere', {});
            ctx.say(T.reverseNo(lonText(st.lon0)), 'bad');
            return;
          }
          set.disabled = true;
          st.turnLive = false;
          st.towns.find((t) => t.name === S.reverse.town).lit = true;
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'reverse');
          paint();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 900);
        };
      }, 300);
    };

    // ── VARIER: the trap — « (0° ; 0°) is Greenwich » ──
    const trap = (next) => {
      st.view = 'trap';
      st.who = 'Sohan';
      st.towns = [];
      st.formula = '$(0^\\circ ; 0^\\circ)$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askEstimate(ctx, sh, { q: T.trapEstimateQ, choices: ctx.shuffle(T.trapEstimate), id: 'la-trap' }, (pick) => {
          turnTo(0, T.trapTurnQ, T.turnHow, () => {
            st.zero = true;
            st.towns = [{ name: 'Greenwich', at: S.greenwichAt, lit: true }];
            st.lit = S.greenwich;
            paint();
            if (pick === 'non') ctx.learn.ok(KEY, 'decide');
            ctx.say(T.trapSay);
            ctx.afterVoice(() => {
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 700);
            }, 300);
          });
        });
      }, 300);
    };

    // ── VARIER: Basile's card, the two numbers swapped ──
    const basile = (next) => {
      st.view = 'basile';
      st.who = 'Basile';
      st.zero = null;
      st.lit = null;
      const town = S.towns.find((t) => t.name === S.reverse.town);
      st.towns = [{ name: town.name, at: town.at }];
      st.basile = [S.basile.lat, S.basile.lon];
      st.lon0 = town.at[1];
      st.formula = `${town.name} : $(${Math.abs(S.basile.lat)}^\\circ\\,\\text{S} ; ${S.basile.lon}^\\circ\\,\\text{E})$`;
      paint();
      ctx.say(T.basile);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.basileQ, id: 'la-basile', list: S.basileList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.basileOk, 'good');
            ctx.afterVoice(
              () =>
                card({
                  town,
                  q: T.fixQ,
                  id: 'la-fix',
                  onOk: () => {
                    st.basile = null;
                    st.towns[0].lit = true;
                    st.formula = `${town.name} : ${coordOf(town.at)}`;
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 700);
                  },
                }),
              400,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.loupesLive = false;
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, dire, predict, reverse, trap, basile, ecrire]).start();
  },
};
