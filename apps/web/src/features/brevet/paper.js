/**
 * « BREVET BLANC » — THE PAPER AS IT IS SAT, MARKED AND SENT (PURE). The exercises are the bank's, as they are; only the
 * display draws « PGCD(a ; b) » as a formula (`namesAsMath`, the lesson sittings' own) and deals each choice list anew.
 *
 *   points    the brevet's scale: part 1 shares 6 points, part 2 shares 14 in proportion to the bank's own points; inside an
 *             exercise the points are shared between its typed steps in quarter points (`shareQuarters`); a « Montrer
 *             que » step (`selfCheck`) is written on the paper only and carries none.
 *   mark      the practice space's evaluator: right (or equivalent) → the step's points, partly right → half (in quarters),
 *             anything else → 0 — the same rule as a lesson's sitting (`kit/bankSitting.js › markBank`).
 *   evidence  `sheetsOf`: ONE practice copy per exercise (its lesson, its level), every answered typed step once, raw — the
 *             exact path of a lesson's sitting (`kit/bankEvidence.js › sendSitting`): the SERVER reads the question in the
 *             content and re-computes the verdict; the browser's outcome travels only as a prediction.
 */
import * as practice from '@smarter-academy/core/practice/index.js';
import { answeredBank, examPoints, namesAsMath, shareQuarters } from '../../lessons/common/gameworld/kit/bankSitting';
import { SCALE } from './assemble';

const { evaluateAnswer, isSuccessOutcome, OUTCOMES } = practice;

/** `total` points shared in quarter points in proportion to `weights` (largest remainders); the parts add up exactly. */
export function sharePoints(total, weights) {
  const sum = weights.reduce((t, w) => t + Math.max(0, w), 0);
  if (!weights.length) return [];
  const quarters = Math.round(total * 4);
  const exact = weights.map((w) => (sum > 0 ? (Math.max(0, w) / sum) * quarters : quarters / weights.length));
  const base = exact.map(Math.floor);
  let left = quarters - base.reduce((t, x) => t + x, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    base[i] += 1;
    left -= 1;
  }
  return base.map((q) => q / 4);
}

const PART_POINTS = { auto: 6, prob: 14 };

/**
 * The paper of `assemblePaper` → what the page draws: `{ seed, minutes, parts: [{ key, points, exercises }] }`.
 * `info(lesson)` gives `{ unit, unitTitle, lessonTitle }` for the result and the correction.
 */
export function paperView(paper, info = () => ({})) {
  let n = 0;
  const parts = paper.parts.map((p) => {
    const weights = p.items.map((it) => examPoints(it.ex.metadata?.exam?.points) || 1);
    const pts = sharePoints(PART_POINTS[p.key], p.key === 'auto' ? weights.map(() => 1) : weights);
    const exercises = p.items.map((it, i) => {
      n += 1;
      return exerciseView(it, `${p.key === 'auto' ? 'a' : 'p'}${i + 1}`, pts[i], p.key, i + 1, info(it.lesson));
    });
    return { key: p.key, points: PART_POINTS[p.key], exercises, minutes: p.minutes };
  });
  return { seed: paper.seed, minutes: paper.minutes, parts, count: n };
}

const shown = (t) => namesAsMath(t);

function exerciseView(it, id, points, part, n, meta) {
  const ex = it.ex;
  const typed = ex.questions.filter((q) => q.answerType !== 'selfCheck');
  const share = shareQuarters(points, typed.length);
  let t = 0;
  return {
    id,
    part,
    n,
    lesson: it.lesson,
    level: it.level,
    bankId: ex.id,
    unit: meta.unit ?? null,
    unitTitle: meta.unitTitle ?? '',
    lessonTitle: meta.lessonTitle ?? '',
    title: namesAsMath(ex.metadata?.title ?? ''),
    calculator: ex.calculator === true,
    minutes: it.minutes,
    points,
    statement: shown(ex.statement?.content ?? ''),
    formulas: (ex.statement?.formulas ?? []).map(shown),
    figure: ex.statement?.figure ?? null,
    table: ex.statement?.table
      ? { ...ex.statement.table, head: ex.statement.table.head.map(shown), rows: ex.statement.table.rows.map((r) => r.map(shown)) }
      : null,
    questions: ex.questions.map((q, k) => {
      const paperOnly = q.answerType === 'selfCheck';
      return {
        id: `${id}q${k + 1}`,
        qid: q.id,
        step: q.step,
        sub: q.sub ?? null,
        lead: shown(q.lead ?? null),
        text: shown(q.statement ?? ''),
        answerType: q.answerType,
        paper: paperOnly,
        points: paperOnly ? 0 : share[t++],
        bank: q,
        shown: {
          ...q,
          statement: shown(q.statement),
          lead: shown(q.lead),
          ...(q.choices ? { choices: q.choices.map((c) => ({ ...c, content: shown(c.content) })) } : {}),
        },
      };
    }),
  };
}

/** A choice list dealt anew (the owner's rule: every choice list is shuffled at display). `rand`: [0, 1). */
export function dealChoices(q, rand = Math.random) {
  if (!q.shown?.choices) return q;
  const c = q.shown.choices.slice();
  for (let i = c.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return { ...q, shown: { ...q.shown, choices: c } };
}

export const exercisesOf = (view) => view.parts.flatMap((p) => p.exercises);
export const answered = (q, v) => answeredBank(q, v);

/** The evaluator's verdict, or ABANDONED for an empty answer. Never throws. */
function outcomeOf(q, v) {
  if (!answeredBank(q, v)) return OUTCOMES.ABANDONED;
  try {
    return evaluateAnswer(v, q.bank).outcome;
  } catch {
    return OUTCOMES.SYNTAX_ERROR;
  }
}

/** The points an answer earns. */
export function markOf(q, v) {
  const o = outcomeOf(q, v);
  if (isSuccessOutcome(o)) return q.points;
  if (o === OUTCOMES.PARTIALLY_CORRECT) return Math.floor(q.points * 2) / 4;
  return 0;
}

const q4 = (x) => Math.round(x * 4) / 4;

/**
 * The copy marked in the brevet's shape: points per exercise and per part, the total on 20, and the chapters to take back
 * (an exercise under half its points sends its chapter back, the chapter that lost most first).
 */
export function resultOf(view, answers) {
  const exercises = exercisesOf(view).map((e) => {
    const got = q4(e.questions.reduce((t, q) => t + markOf(q, answers[q.id]), 0));
    return { id: e.id, part: e.part, n: e.n, got, points: e.points, unit: e.unit, unitTitle: e.unitTitle, lessonTitle: e.lessonTitle };
  });
  const parts = view.parts.map((p) => ({
    key: p.key,
    points: p.points,
    got: q4(exercises.filter((e) => e.part === p.key).reduce((t, e) => t + e.got, 0)),
  }));
  const back = new Map();
  for (const e of exercises) {
    if (e.got >= e.points / 2 || !e.unit) continue;
    const b = back.get(e.unit) ?? { unit: e.unit, title: e.unitTitle, lost: 0, lessons: [] };
    b.lost += e.points - e.got;
    if (e.lessonTitle && !b.lessons.includes(e.lessonTitle)) b.lessons.push(e.lessonTitle);
    back.set(e.unit, b);
  }
  return {
    total: q4(exercises.reduce((t, e) => t + e.got, 0)),
    scale: SCALE,
    parts,
    exercises,
    takeBack: [...back.values()].sort((a, b) => b.lost - a.lost),
  };
}

/** The exercises left completely empty (indexes in the paper's order), for the one reminder before the hand-in. */
export function emptyExercises(view, answers) {
  return exercisesOf(view)
    .map((e, i) => [e, i])
    .filter(([e]) => {
      const typed = e.questions.filter((q) => !q.paper);
      return typed.length > 0 && typed.every((q) => !answeredBank(q, answers[q.id]));
    })
    .map(([, i]) => i);
}

/**
 * What goes to the practice engine for a handed-in paper: one copy per exercise with at least one answered typed step —
 * `{ lesson, level, sessionId, items, exercises }`, the shape `kit/bankEvidence.js › sendSitting` posts. `id()` makes the
 * uuids (injected: pure). A step left blank is not sent (the server would read it as abandoned, which is inert).
 */
export function sheetsOf(view, answers, id) {
  return exercisesOf(view)
    .map((e) => {
      const items = e.questions
        .filter((q) => !q.paper && answeredBank(q, answers[q.id]))
        .map((q) => ({
          exerciseId: e.bankId,
          questionId: q.qid,
          attemptUuid: id(),
          answer: answers[q.id],
          outcome: outcomeOf(q, answers[q.id]),
        }));
      return { lesson: e.lesson, level: e.level, sessionId: id(), items, exercises: [e.bankId] };
    })
    .filter((s) => s.items.length > 0);
}

/** The model copy of a step: the bank's solution lines, then its result (a formula unless it is words). */
export function modelOf(q) {
  const lines = (q.bank.solution?.lines ?? []).map(shown);
  const r = q.bank.solution?.result;
  if (r) lines.push(/[A-Za-zÀ-ÿ]{3,}/.test(r) && !/\\/.test(r) ? shown(r) : shown(`$${r}$`));
  return lines;
}

/** What he wrote, as a line of MathText. */
export function writtenOf(q, v) {
  if (!answeredBank(q, v)) return null;
  if (q.answerType === 'choice') return shown(q.bank.choices?.find((c) => c.id === v.choiceId)?.content ?? '');
  if (q.answerType === 'factorization') return `$${String(v.value).replaceAll('$', '')}$`;
  if (q.answerType === 'affine') {
    const b = String(v.b).trim();
    const neg = /^[-−]/.test(b);
    return `$${String(v.a).trim().replace('−', '-')}x ${neg ? '-' : '+'} ${b.replace(/^[-−]/, '')}$`;
  }
  return String(v.value);
}

/** « 13,25 » — a mark as the copy writes it. */
export const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
