/**
 * « MON LABO », AS A WORKBENCH (owner, 2026-12-01): a place to WORK, entered from a lesson's home.
 *   the rail      « L’outil de la leçon » (open on arrival), « Utiles ici », then what he took out of the cabinet;
 *   the surface   the open tool, as large as the window allows — the rail folds away (« Masquer les outils ») and the
 *                 whole lab goes to the browser's real full screen (owner, 2026-12-03), both for this visit only;
 *   the cabinet   « Tout le labo »: every tool he has reached, BY DOMAIN — one click puts it on the table.
 * What he sees first is all and only what serves THIS lesson (`tools.js › benchToolsFor`). NOTHING IS SAVED: the table
 * is empty at each visit (his decision), nothing is marked, nothing is sent.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  LayoutGrid,
  Maximize,
  Minimize,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useFullscreen } from '../../classroom/useFullscreen';
import { LabSound } from '../sound';
import { useBenchSounds } from './benchSounds';
import { benchToolsFor, isOwnTool, lessonTitleOf } from './tools';
import './workbench.css';
import { useSoundPrefs } from '../../../../sound/useSound';

const VIEWS = new Map();
const viewOf = (tool) => {
  if (!VIEWS.has(tool.id)) VIEWS.set(tool.id, lazy(tool.load));
  return VIEWS.get(tool.id);
};

// `backToLesson`: the lab was opened from INSIDE a running lesson (its header's « 🧪 Labo », owner 2026-12-08): its way
// out says where it leads — « ← Retour à la leçon », back exactly where he was — instead of a bare ✕
// `table`: the running lesson's own ref (owner, 2026-12-11: he goes to the lab and back as he likes): the tool he had
// open and what he had built on it are laid again when he comes back to the lab, as long as the lesson is open
// `frame`: the lab opened from the lesson's home lies in the student's frame, beside his nav bar (owner, 2026-12-09):
// `{ full, toggleFull }` of `components/student/GameSpaceFrame › SideFrame` — its full-screen key is the frame's, and it
// takes the home's look (`data-wb-look="hub"`, workbench.css)
export default function Workbench({
  lessonCode,
  lessonTitle,
  onClose,
  inline = false,
  backToLesson = false,
  table = null,
  frame = null,
}) {
  const lab = useMemo(() => benchToolsFor(lessonCode), [lessonCode]);
  const first = lab.mine[0] ?? lab.useful[0] ?? lab.all[0] ?? null;
  const [left] = useState(() => table?.current ?? {});
  const [toolId, setToolId] = useState(left.toolId ?? first?.id ?? null);
  const [work, setWork] = useState(left.work ?? {});
  const [picked, setPicked] = useState(left.picked ?? []);
  const [cabinet, setCabinet] = useState(false);
  const [rail, setRail] = useState(left.rail ?? true);
  useEffect(() => {
    if (table) table.current = { toolId, work, picked, rail };
  }, [table, toolId, work, picked, rail]);
  const root = useRef(null);
  const screen = useFullscreen(root);
  const isFull = frame ? frame.full : screen.isFullscreen;
  const toggleFull = frame ? frame.toggleFull : () => (screen.isFullscreen ? screen.exit() : screen.request());
  // the lab's own sounds (`sound.js`), the same in every lesson — on or off with the STUDENT's effects switch (SOUND.md),
  // kept for his account: its key here and the nav bar's say the same thing
  const [prefs, setPrefs] = useSoundPrefs();
  const sound = prefs.fx;
  const setSound = (next) => setPrefs({ fx: typeof next === 'function' ? next(sound) : next });
  const own = useRef(null);
  const play = useCallback(
    (name, a, b) => {
      if (!sound) return;
      own.current ??= new LabSound();
      own.current.play(name, a, b);
    },
    [sound],
  );
  // every atelier's sounds, from one place (`benchSounds.js`): a tab, a number, a run, something dragged
  const sounds = useBenchSounds(play);
  const tool = lab.all.find((t) => t.id === toolId) ?? first;
  const Tool = tool ? viewOf(tool) : null;
  const onRail = (t) => lab.mine.includes(t) || lab.useful.includes(t);

  const setState = useCallback(
    (next) => setWork((w) => ({ ...w, [toolId]: typeof next === 'function' ? next(w[toolId] ?? null) : next })),
    [toolId],
  );
  const open = (t) => {
    play('open');
    setToolId(t.id);
    setCabinet(false);
    if (!onRail(t)) setPicked((p) => [...p.filter((id) => id !== t.id), t.id].slice(-5));
  };

  const Row = ({ t }) => (
    <button
      type="button"
      className={`wb-tool${t.id === tool?.id && !cabinet ? ' is-on' : ''}`}
      onClick={() => open(t)}
      data-wb-tool={t.id}
      data-ll-tool={t.id}
    >
      <i aria-hidden="true">{t.icon}</i>
      <span>
        <b>{t.name}</b>
        <small>{t.hint}</small>
      </span>
    </button>
  );
  const Group = ({ title, tools }) =>
    tools.length > 0 && (
      <>
        <h3>{title}</h3>
        {tools.map((t) => (
          <Row key={t.id} t={t} />
        ))}
      </>
    );

  const page = (
    <div
      ref={root}
      className={`wb-root${inline || frame ? ' wb-root--inline' : ''}`}
      data-wb-look={frame ? 'hub' : undefined}
      data-lesson-lab={lessonCode}
      data-wb-on={tool?.id}
      data-wb-rail={rail ? 'open' : 'hidden'}
      data-wb-full={isFull ? '1' : '0'}
      {...sounds.on}
    >
      <header className="wb-head">
        {frame && (
          <button type="button" className="wb-btn wb-btn--home" onClick={onClose} data-wb-close data-ll-close>
            ‹ La leçon
          </button>
        )}
        <button
          type="button"
          className="wb-btn wb-btn--close"
          onClick={() => setRail((on) => !on)}
          aria-label={rail ? 'Masquer les outils' : 'Montrer les outils'}
          title={rail ? 'Masquer les outils' : 'Montrer les outils'}
          aria-expanded={rail}
          data-wb-rail-toggle
        >
          {rail ? <PanelLeftClose size={20} aria-hidden="true" /> : <PanelLeftOpen size={20} aria-hidden="true" />}
        </button>
        <div className="wb-brand">
          <i aria-hidden="true">🧪</i>
          <div>
            <h2>Mon labo</h2>
            <p>{lessonTitle}</p>
          </div>
        </div>
        {!backToLesson && <p className="wb-note">Ici tu essaies librement : rien n’est noté, rien n’est gardé.</p>}
        {backToLesson && <span className="wb-spacer" />}
        <button
          type="button"
          className={`wb-btn${cabinet ? ' is-on' : ''}`}
          onClick={() => setCabinet((c) => !c)}
          data-wb-cabinet
        >
          <LayoutGrid size={18} aria-hidden="true" /> Tout le labo
        </button>
        <button
          type="button"
          className="wb-btn"
          onClick={() => setWork((w) => ({ ...w, [toolId]: null }))}
          data-wb-clear
        >
          <RotateCcw size={18} aria-hidden="true" /> Table vide
        </button>
        {frame || screen.supported ? (
          <button
            type="button"
            className="wb-btn wb-btn--close"
            onClick={toggleFull}
            aria-label={isFull ? 'Quitter le plein écran' : 'Plein écran'}
            title={isFull ? 'Quitter le plein écran' : 'Plein écran'}
            aria-pressed={isFull}
            data-wb-fullscreen
            data-game-full-toggle={frame ? '' : undefined}
          >
            {isFull ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
          </button>
        ) : null}
        <button
          type="button"
          className="wb-btn wb-btn--close"
          onClick={() => setSound((on) => !on)}
          aria-label="Le son"
          aria-pressed={sound}
          data-ll-sound
        >
          {sound ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
        </button>
        {!frame && (
          <button
            type="button"
            className={backToLesson ? 'wb-btn wb-btn--back' : 'wb-btn wb-btn--close'}
            onClick={() => {
              // only the lab's OWN full screen: a lesson played in full screen stays so
              if (document.fullscreenElement === root.current) screen.exit();
              onClose();
            }}
            aria-label={backToLesson ? 'Retour à la leçon, là où tu en étais' : 'Fermer le labo'}
            title={backToLesson ? 'Retour à la leçon, là où tu en étais' : undefined}
            data-wb-close
            data-ll-close
          >
            {backToLesson ? (
              <>
                <span aria-hidden="true">←</span> Retour à la leçon
              </>
            ) : (
              <X size={20} aria-hidden="true" />
            )}
          </button>
        )}
      </header>
      <div className={`wb-body${rail ? '' : ' wb-body--wide'}`}>
        <nav className="wb-rail" aria-label="Les outils du labo" hidden={!rail}>
          <Group title={lab.mine.length > 1 ? 'Les outils de la leçon' : 'L’outil de la leçon'} tools={lab.mine} />
          <Group title="Utiles ici" tools={lab.useful} />
          <Group
            title="Sortis de l’armoire"
            tools={picked.map((id) => lab.all.find((t) => t.id === id)).filter(Boolean)}
          />
        </nav>
        <main className="wb-surface" ref={sounds.surface}>
          {cabinet ? (
            <div className="wb-cabinet" data-wb-gallery>
              {lab.gallery.map(({ domain, tools }) => (
                <section key={domain}>
                  <h3>{domain}</h3>
                  <div className="wb-cards">
                    {tools.map((t) => (
                      <button key={t.id} type="button" className="wb-card" onClick={() => open(t)} data-wb-card={t.id}>
                        <i aria-hidden="true">{t.icon}</i>
                        <b>{t.name}</b>
                        <small>{t.hint}</small>
                        <em>{isOwnTool(t, lessonCode) ? 'Cette leçon' : lessonTitleOf(t)}</em>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            Tool && (
              <Suspense fallback={<p className="wb-wait">On prépare la table…</p>}>
                <Tool
                  key={tool.id}
                  state={work[tool.id] ?? null}
                  setState={setState}
                  lessonCode={lessonCode}
                  play={play}
                />
              </Suspense>
            )
          )}
        </main>
      </div>
    </div>
  );
  return inline || frame ? page : createPortal(page, document.body);
}
