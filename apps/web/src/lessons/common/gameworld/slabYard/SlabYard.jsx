/**
 * THE SHELL OF EVERY FLAT WORLD (GAME_WORLD.md « The slab yard »): a world on kit2d, « Ligne Express » and « Le monde
 * réglable » each give it their engine (`mount`), their id (`world`) and their save slot (`slot`); `LessonGameWorld`
 * mounts it like every world, with the same props: { lesson, config, basePath, exitTo, onModule, completedModules,
 * preview }. It was first the flat world `slab-yard` « Le chantier des dalles », which no lesson opens any more
 * (founder, 2026-12-10: a lesson has ONE world); its journey (`engine/core.js › mountYard`) is still the default
 * engine here and goes when the engine's rounds — which every training-space level plays — are split from it.
 *
 * NO three.js: the board is SVG and DOM, drawn by an imperative engine (`engine/core.js`) this shell mounts into a
 * full-window portal and disposes on the way out. The shell plugs it into the platform (`kit/runtimeWiring.js`, the
 * same wiring as the 3D shell): the save in the browser and its copy on the server, the end of the story that marks
 * every module, the modules a key step teaches, the answers that count. In a teacher's PREVIEW the yard starts from
 * nothing and nothing is written or sent. Sound: the same preference as every world; the dark look: remembered here.
 */
import { lazy, Suspense, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import { scopedStorage as storage } from '../../../../utils/storage';
import { readSave } from '../kit/saveSync';
import { runtimeCallbacks, useRuntimeFlush } from '../kit/runtimeWiring';
import { levelAsked, toolPath } from '../../../lessonEntry';
import { mountRound, mountYard } from './engine/core';
import { arcade } from './engine/arcade';
import './slabYard.css';
import { setLivePart } from '../../../../features/studyTime/livePart';
import { setSoundPrefs, soundPrefs } from '../../../../sound/service';

// « Mon labo » laid over a running lesson (an engine that offers it calls `onLab`): loaded on his first click
const LessonLab = lazy(() => import('../../lessonlab/LessonLab'));

const THEME_KEY = 'smarter_slab_theme';

export default function SlabYard({
  lesson,
  config,
  basePath,
  exitTo,
  onModule,
  completedModules = [],
  preview = false,
  // the world's own engine, mounted with the same options (every wrapper gives its own, with its id and its slot)
  mount = mountYard,
  world = 'slab-yard',
  // the save slot of a world that is not the lesson's first (`kit/saveSync.js`: one slot per world); null: the first
  slot = null,
}) {
  const host = useRef(null);
  const navigate = useNavigate();
  const previewRef = useRef(preview);
  previewRef.current = preview;
  const onModuleRef = useRef(onModule);
  onModuleRef.current = onModule;
  const auth = useContext(AuthContext);
  const tokenRef = useRef(null);
  tokenRef.current = auth?.token ?? null;
  const go = useRef(null);
  go.current = { navigate, exitTo, basePath };
  // a GAME LEVEL of the training space, asked for by its address (`?monde=1&jouer=<node>:<level>`, lessonEntry.js)
  const [asked] = useState(() => levelAsked(new URLSearchParams(window.location.search)));
  const [again, setAgain] = useState(0);
  // the lab open over the lesson: the node the engine gives inside its own root, and its way back
  const [lab, setLab] = useState(null);
  const labTable = useRef(null); // what he had on the lab's table, kept while the lesson is open
  useRuntimeFlush(tokenRef, config.id);
  // the stage he is in, told to the study clock (USAGE_TRACKING.md): which part of which lesson takes the time
  const scene = useRef(null);
  useEffect(() => {
    setLivePart(lab ? 'labo' : scene.current);
  }, [lab]);
  useEffect(() => () => setLivePart(null), []);

  useEffect(() => {
    const {
      storyEnd,
      onSave,
      onModule: mark,
      onEvidence,
    } = runtimeCallbacks({
      config,
      lesson,
      tokenRef,
      previewRef,
      onModuleRef,
    });
    // a world that is not the lesson's first plays from its OWN save slot (`slot`, `saveSync.js`): the lesson's first
    // save — the kept world's progress, the practice's stars — is never read nor written by it
    const mine = slot ? runtimeCallbacks({ config, lesson, tokenRef, previewRef, onModuleRef, slot }) : null;
    const inPreview = () => previewRef.current;
    // the kit's tools write THEIR part of the same save (the practice, the exam ladder, the sheets — `ToolsRuntime`): what
    // the yard writes is laid over what is there, never in its place
    const keep = (data) => ({ ...(readSave(config.id, slot) ?? {}), ...data });
    const sound = soundPrefs().fx; // the student's effects switch (src/sound, SOUND.md)
    const theme = storage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    const ladder = lesson.ladder;
    if (asked && ladder?.nodes[asked.node]?.levels[asked.level] && !inPreview()) {
      // ONE LEVEL of « Espace jeu », played as a run of Zéro: six waves of the ladder, one pallet right in each
      const id = ladder.levelId(asked.node, asked.level);
      const name = lesson.text?.levels?.[ladder.nodes[asked.node].id]?.[asked.level] ?? 'La course de Zéro';
      let last = null;
      const WAVES = 6;
      const back = () => go.current.navigate(toolPath(go.current.basePath, 'entrainement'));
      const round = mountRound(
        host.current,
        () =>
          arcade({
            title: name,
            questions: WAVES,
            goals: [3, 5, 6],
            slips: false,
            gen: () => {
              last = ladder.makeWave(Math.random, asked.node, asked.level, last);
              return { q: last.q, o: last.o, a: last.good, why: last.why };
            },
            onEnd: (end) => {
              const stars = end.right >= 6 ? 3 : end.right >= 5 ? 2 : end.right >= 3 ? 1 : 0;
              const before = readSave(config.id) ?? { v: 1, stage: 0 };
              const was = before.practice?.[id] ?? { stars: 0, best: 0 };
              if (stars > 0)
                onSave({
                  ...before,
                  practice: {
                    ...(before.practice ?? {}),
                    [id]: { stars: Math.max(was.stars, stars), best: Math.max(was.best ?? 0, end.score) },
                  },
                });
              end.show(`<div class="arc-card-over"><div class="arc-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
                <h3>${end.right} bonne${end.right > 1 ? 's' : ''} palette${end.right > 1 ? 's' : ''} sur ${end.total}</h3>
                <p>${stars ? 'Niveau réussi : le suivant s’ouvre dans ton espace d’entraînement.' : 'Il en faut 3 du premier coup pour réussir le niveau.'}</p>
                <div class="row"><button class="big alt" data-sy-level-again>Rejouer ▶</button><button class="big go" data-sy-level-back>Retour à l’entraînement</button></div></div>`);
              host.current.querySelector('[data-sy-level-again]').onclick = () => setAgain((n) => n + 1);
              host.current.querySelector('[data-sy-level-back]').onclick = back;
            },
          }),
        { sound, theme },
      );
      host.current.classList.add('sy-root--level');
      // the way out of a level (owner, 2026-12-01: « add the exist button in the Espace jeu games »): back to the training
      // space at any moment — a level left before its end writes nothing
      const quit = document.createElement('button');
      quit.className = 'ghost sy-level-quit';
      quit.setAttribute('data-sy-quit', '');
      quit.textContent = '✕ Quitter';
      quit.onclick = back;
      host.current.appendChild(quit);
      return () => round.dispose();
    }
    const save = inPreview() ? null : readSave(config.id, slot);
    if (!inPreview()) (mine?.storyEnd ?? storyEnd)(save);
    const engine = mount(host.current, lesson, {
      save,
      preview: inPreview(),
      demo: Boolean(import.meta.env.DEV) || inPreview(),
      sound,
      theme,
      unlockedKeys: lesson.keysFromModules?.(completedModules) ?? [],
      // a teacher's preview: nothing is written, nothing is sent
      onSave: (data) => !inPreview() && (mine?.onSave ?? onSave)(keep(data)),
      onModule: (n) => !inPreview() && mark(n),
      onEvidence: (context, ev) => !inPreview() && onEvidence(context, ev),
      onSound: (on) => setSoundPrefs({ fx: on }),
      onTheme: (theme) => storage.setItem(THEME_KEY, theme),
      onExit: () => go.current.navigate(go.current.exitTo),
      onNext: (path) => go.current.navigate(path),
      onScene: (id) => {
        scene.current = id;
        setLivePart(id);
      },
      onLab: (node, close) => setLab({ node, close }),
    });
    return () => {
      setLab(null);
      labTable.current = null;
      engine.dispose();
    };
    // one engine per lesson: the props it reads are read when it opens (as the 3D shell does)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.id, again]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return createPortal(
    <div className="sy-shell" data-gameworld={world} data-sy-modules={config.modules?.length ?? 0}>
      <div ref={host} />
      {lab &&
        createPortal(
          <Suspense fallback={null}>
            <LessonLab
              inline
              backToLesson
              table={labTable}
              lessonCode={config.id}
              lessonTitle={config.title}
              onClose={() => {
                lab.close();
                setLab(null);
              }}
            />
          </Suspense>,
          lab.node,
        )}
    </div>,
    document.body,
  );
}
