import { CHAPTERS } from './chapters';

/** The thirteen chapters of 3e, one tile each; `tile(chapter, inside)` makes the link or the button. */
export default function ChapterWall({ tile, className = '' }) {
  return (
    <div className={`wall13 ${className}`}>
      {CHAPTERS.map((c) =>
        tile(
          c,
          <>
            <b>{c.number}</b>
            <span>{c.title}</span>
          </>,
        ),
      )}
    </div>
  );
}
