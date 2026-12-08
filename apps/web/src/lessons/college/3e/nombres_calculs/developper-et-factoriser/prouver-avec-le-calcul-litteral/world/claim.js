/**
 * 🗝 3 · « Le contre-exemple » — true for all? (the prototype's `claim`, `l4.js`).
 * DRAG A NUMBER into the claim, then DRAG THE CLAIM to a bin — the board computes both sides for each number and files
 * it under « marche » or « ne marche pas »; the claim goes to « réfutée » (with its counter-example) or « pas réfutée :
 * il faudra une preuve ». A true claim can not be refuted: every number works.
 * `test(v)` → { ok, detail } (the lesson's `CLAIMS`, checked by `yard.test.js`).
 */
import {
  text,
  wait,
  line,
  zero,
  chest,
  good,
  bad,
  setSolver,
  hint,
  inside,
  burst,
  SFX,
  num,
  popOut,
} from '../../../../../../common/gameworld/slabYard';
import { roundEnd, zone, token, card, movable, box, appear } from './hand';

export function claim({ intro, say, nums, test }) {
  const st = roundEnd();
  zero(intro, '?');
  const tried = [],
    kids = { yes: 0, no: 0 };
  const cardC = card(140, 30, 680, 70, `« ${say} »`, { size: 21, stroke: 'var(--hot)' });
  text('glisse un nombre dans la phrase · puis glisse la phrase dans un bac', 480, 128, 16, 'soft');
  box(60, 205, 400, 195, 'var(--panel2)');
  box(500, 205, 400, 195, 'var(--panel2)');
  text('✔ marche', 260, 230, 18).style.fill = 'var(--ok)';
  text('✘ ne marche pas', 700, 230, 18).style.fill = 'var(--red)';
  const bins = [
    { id: 'no', label: 'réfutée', sub: 'un contre-exemple la casse', x: 60, col: 'var(--red)' },
    { id: 'yes', label: 'pas réfutée', sub: 'il faudra une preuve', x: 500, col: 'var(--ok)' },
  ].map((b) => {
    box(b.x, 420, 400, 86, 'var(--bed)', { stroke: b.col, 'stroke-width': 3, 'stroke-dasharray': '10 7' });
    text(b.label, b.x + 200, 456, 22).style.fill = b.col;
    text(b.sub, b.x + 200, 484, 16, 'soft');
    return b;
  });
  const counter = () => tried.find((r) => !r.ok);
  const refresh = () => {
    chest(tried.length);
    const c = counter();
    line(
      c
        ? `contre-exemple : ${c.detail}`
        : tried.length
          ? `${tried.length} essai${tried.length > 1 ? 's' : ''}, tous marchent`
          : 'vrai pour tous les nombres ?',
    );
  };
  const feed = (v, tok) => {
    if (st.over || tok.used) return;
    const r = { v, ...test(v) };
    tried.push(r);
    good();
    SFX.snap();
    tok.used = true;
    popOut(tok);
    const col = r.ok ? 'yes' : 'no',
      y = 258 + kids[col]++ * 24;
    const e = text(r.detail, r.ok ? 260 : 700, y, 18);
    e.style.fill = r.ok ? 'var(--ink)' : 'var(--red)';
    appear(
      e,
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 300 },
    );
    if (!r.ok) {
      burst(700, y - 6, 'var(--red)', 12);
      zero(`${r.detail} : la phrase ne marche pas pour ${num(v)}.`, null, '');
    } else zero(`${r.detail} : ça marche. Un essai de plus, ou ta conclusion ?`, null);
    refresh();
  };
  const toks = nums.map((v, i) => {
    const t = token(480 - (nums.length - 1) * 50 + i * 100, 165, num(v), { r: 27 });
    movable(t, (q, moved) => {
      if (!moved || inside(q, zone(140, 30, 680, 70), 20)) feed(v, t);
      return false;
    });
    return t;
  });
  const file = (b) => {
    if (st.over) return false;
    const c = counter(),
      truth = nums.every((v) => test(v).ok);
    if (b.id === 'no') {
      if (c) {
        good();
        SFX.pop();
        line(`réfutée : ${c.detail}`);
        st.finish(`Réfutée par UN seul nombre : ${num(c.v)}. Peu importe combien d’autres marchent.`);
        return true;
      }
      bad(
        tried.length
          ? `Ta colonne « ne marche pas » est vide : aucun nombre ne la casse encore.`
          : 'Rien ne la casse encore : essaie d’abord des nombres.',
      );
      return false;
    }
    if (c) {
      bad(`La colonne « ne marche pas » contient ${num(c.v)} : un seul contre-exemple suffit à la réfuter.`);
      return false;
    }
    if (!truth && tried.length < nums.length) {
      bad(
        `Tu as essayé ${tried.length} nombre${tried.length > 1 ? 's' : ''} sur ${nums.length} : essaie les autres avant de conclure.`,
      );
      return false;
    }
    if (tried.length < 4) {
      zero(
        `Seulement ${tried.length} essai${tried.length > 1 ? 's' : ''}. Essaie encore un peu, surtout les nombres « bizarres ».`,
        null,
      );
      return false;
    }
    good();
    SFX.pop();
    line(`${tried.length} essais marchent… preuve à faire`);
    st.finish('Aucun nombre ne la casse. Mais des essais ne prouvent rien : il faudra une preuve avec une lettre.');
    return true;
  };
  movable(cardC, (q, moved) => {
    const b = bins.find((k) => inside(q, zone(k.x, 420, 400, 86), 20));
    return moved && b ? file(b) : false;
  });
  setSolver(async () => {
    const truth = nums.every((v) => test(v).ok);
    for (let i = 0; i < nums.length && !counter() && !(truth && tried.length >= 4); i++) {
      feed(nums[i], toks[i]);
      await wait(380);
    }
    file(bins[counter() ? 0 : 1]);
  });
  hint([toks[0].hx, 165], [480, 66]);
  refresh();
}
