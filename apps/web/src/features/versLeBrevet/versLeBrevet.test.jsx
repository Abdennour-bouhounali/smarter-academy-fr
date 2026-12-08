// « Vers le brevet » serves ANY unit: what a unit draws comes with its content (a lesson's `Manip`, a solved
// exercise's `picture.draw`, the map's `map`) and the feature names none of it. Server render of a TOY unit — the first
// state of each piece only (no browser here).
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { useCopy, CopyLines, Picture } from './After';
import { ChapterMap, LessonBody } from './ChapterMap';
import { T } from './text';

globalThis.window = globalThis.window ?? {};

const ToyManip = ({ theme, sound }) => <p data-toy-manip>{`manip ${theme} ${sound}`}</p>;
const lesson = (id, extra = {}) => ({
  id,
  title: `Leçon ${id}`,
  short: `règle ${id}`,
  idea: 'idée',
  rule: 'règle',
  example: 'exemple',
  trap: 'piège',
  manip: `Fais le geste ${id}.`,
  words: [{ w: 'mot', d: 'définition' }],
  Manip: ToyManip,
  ...extra,
});
const UNIT = {
  title: 'Unité jouet',
  lessons: [lesson('a'), lesson('b', { oneAtATime: true })],
  links: { 'a-b': 'ce que a donne à b' },
  map: {
    tiles: { a: { left: '1%', top: '2%' }, b: { left: '50%', top: '3%' } },
    links: [{ id: 'a-b', d: 'M0 0H10', left: '20%', top: '4%' }],
    then: { left: '70%', top: '5%' },
  },
};
const look = { theme: 'light', sound: false };
const noop = () => {};

describe('vers le brevet — a unit brings what it draws', () => {
  it('the map places the unit’s tiles, lines and words where its `map` says, a colour per rank', () => {
    const html = renderToString(<ChapterMap unit={UNIT} seen={[]} onOpen={noop} onNext={noop} />);
    expect(html).toContain('data-lesson="a" data-tone="0" style="left:1%;top:2%"');
    expect(html).toContain('data-lesson="b" data-tone="1" style="left:50%;top:3%"');
    expect(html).toContain('d="M0 0H10"');
    expect(html).toContain('ce que a donne à b');
    expect(html).toContain('left:70%;top:5%');
  });

  it('a lesson mounts the unit’s manipulation with the look and the sound', () => {
    const html = renderToString(<LessonBody lesson={UNIT.lessons[0]} tell={noop} win={noop} look={look} />);
    expect(html).toContain('data-toy-manip');
    expect(html).toContain('manip light false');
  });

  it('a manipulation that holds an engine waits behind « Jouer » until it is the live one', () => {
    const waiting = renderToString(
      <LessonBody lesson={UNIT.lessons[1]} tell={noop} win={noop} look={look} live={false} onPlay={noop} />,
    );
    expect(waiting).not.toContain('data-toy-manip');
    expect(waiting).toContain('data-vb-play="b"');
    expect(waiting).toContain(T.play);
    expect(waiting).toContain('Fais le geste b.');
    const live = renderToString(<LessonBody lesson={UNIT.lessons[1]} tell={noop} win={noop} look={look} live />);
    expect(live).toContain('data-toy-manip');
  });

  it('a solved exercise draws the unit’s picture, and a line with options asks for the next line', () => {
    const Draw = ({ n, shown }) => <i data-toy-picture>{`${n}:${shown}`}</i>;
    const ex = {
      lines: [
        {
          tag: 'Un',
          t: 'ligne 1',
          why: 'raison',
          ask: 'Quelle ligne ?',
          options: [
            { t: 'non', ok: false, why: 'parce que' },
            { t: 'ligne 1', ok: true },
          ],
        },
      ],
      picture: { draw: Draw, n: 7 },
    };
    expect(renderToString(<Picture picture={ex.picture} shown={0} />)).toContain('7:0');
    function Copy() {
      const copy = useCopy(ex, noop);
      return (
        <>
          <CopyLines ex={ex} copy={copy} />
          <b data-say>{copy.say}</b>
        </>
      );
    }
    const html = renderToString(<Copy />);
    expect(html).toContain('Quelle ligne ?');
    expect(html).toContain('data-line-ok="0"');
    expect(html).toContain('data-line-ok="1"');
    expect(html).toContain(T.solvedPick);
  });

  it('the sentences count what the unit has', () => {
    expect(T.quizIntro(6)).toMatch(/^Six questions/);
    expect(T.quizIntro(11)).toMatch(/^Onze questions/);
    expect(T.mapAll(4)).toMatch(/^Tu as revu les quatre leçons/);
  });
});
