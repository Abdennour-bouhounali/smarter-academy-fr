import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { storage } from '../../utils/storage';
import { paperOf } from './content/papers';
import { markOf } from './marking';

const COPY = (kind) => `sa:libre:copie:${kind}`;
const LAST = (kind) => `sa:libre:note:${kind}`;
const read = (key) => {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
};

const MINUTES = { one: 20, two: 100 };
const blank = (kind) => ({
  kind,
  answers: [],
  lines: {},
  writing: {},
  given: false, // part 1 is collected: nobody comes back to it
  left: { one: MINUTES.one * 60, two: MINUTES.two * 60 },
});

/** The last mark got on a paper on this device, or null. */
export const lastMark = (kind) => read(LAST(kind));

/**
 * THE PUPIL'S COPY, kept on this device at every gesture: a page closed by mistake opens again at the same line, with the
 * same time left. The step is in the address (`?etape=`), so the browser's back key works; a step without a copy is the
 * page itself. `kind`: « exam-2 », « serie-14 » (content/papers.js); one component instance keeps one kind. `last`: the mark of the last copy finished here.
 */
export function useCopy(kind) {
  const [params, setParams] = useSearchParams();
  const [copy, setCopy] = useState(() => read(COPY(kind)));
  const [last, setLast] = useState(() => read(LAST(kind)));

  const update = useCallback(
    (change) =>
      setCopy((was) => {
        const next = { ...was, ...(typeof change === 'function' ? change(was) : change) };
        storage.setItem(COPY(kind), JSON.stringify(next));
        return next;
      }),
    [kind],
  );
  const go = useCallback(
    (step, { replace = false } = {}) =>
      setParams(
        (was) => {
          const next = new URLSearchParams(was); // a series keeps its number in the address
          if (step) next.set('etape', step);
          else next.delete('etape');
          return next;
        },
        { replace },
      ),
    [setParams],
  );

  const start = () => {
    const next = blank(kind);
    storage.setItem(COPY(kind), JSON.stringify(next));
    setCopy(next);
    go('partie-1');
  };
  /** The mark is known: it stays on this device, the copy too until a new one begins. */
  const finish = (more) => {
    const done = { ...copy, ...more, done: true };
    const { mark, max } = markOf(done);
    const note = { mark, max, day: new Date().toISOString().slice(0, 10) };
    update(done);
    storage.setItem(LAST(kind), JSON.stringify(note));
    setLast(note);
    go('note', { replace: true });
  };

  const asked = params.get('etape');
  const after = paperOf(kind).exam ? 'partie-2' : 'note';
  const step = !copy ? null : asked === 'partie-1' && copy.given ? (copy.done ? 'note' : after) : asked;
  const known = ['partie-1', 'partie-2', 'correction', 'note'].includes(step);
  return {
    kind,
    copy,
    last,
    step: known ? step : null,
    /** A copy begun and not finished: the page offers to go on with it. */
    waiting: Boolean(copy) && !copy.done,
    update,
    go,
    start,
    finish,
    resume: () => go(copy.given ? (copy.correcting ? 'correction' : 'partie-2') : 'partie-1'),
  };
}
