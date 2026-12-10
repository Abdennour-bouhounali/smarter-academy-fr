/**
 * THE LESSON'S TOOLS WITH NO WORLD — what arrives before they open: the lesson's CONTENT (its rules, its sheets, its
 * bank) and the student's journey when another device played further. NOT the world: no three.js is asked for
 * (owner, 2026-11-26). « Mon labo » needs neither: it is the lab of every lesson. A tool lies in the student's frame,
 * beside his nav bar, and takes the whole screen only on his click (owner, 2026-12-09; `SideFrame`).
 */
import { Suspense, lazy, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { SideFrame } from '../../../components/student/GameSpaceFrame';
import { loadWorldContent } from '../../worldPreload';
import { pullSave } from './kit/saveSync';
import { hasBench } from '../lessonlab/workbench/tools';

const LessonTools = lazy(() => import('./kit/LessonTools'));
const LessonLab = lazy(() => import('../lessonlab/LessonLab'));

const Waiting = () => <div className="min-h-screen bg-slate-50" data-lesson-tools-loading />;

export default function LessonToolsLoader({ tool, config, exitTo, ...props }) {
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const token = auth?.token ?? null;
  const [lesson, setLesson] = useState(null);

  useEffect(() => {
    if (tool === 'labo') return undefined;
    let alive = true;
    Promise.all([loadWorldContent(config.id), pullSave(token, config.id).catch(() => false)]).then(
      ([content]) => alive && (content ? setLesson(content) : navigate(exitTo, { replace: true })),
      () => alive && navigate(exitTo, { replace: true }),
    );
    return () => {
      alive = false;
    };
  }, [tool, config.id, token, navigate, exitTo]);

  if (tool === 'labo') {
    return (
      <SideFrame name="labo" ownKey={hasBench(config.id)}>
        {(frame) => (
          <Suspense fallback={<Waiting />}>
            <LessonLab
              lessonCode={config.id}
              lessonTitle={config.title}
              onClose={() => navigate(exitTo)}
              frame={frame}
            />
          </Suspense>
        )}
      </SideFrame>
    );
  }
  if (!lesson) return <Waiting />;
  return (
    <SideFrame name={tool}>
      {(frame) => (
        <Suspense fallback={<Waiting />}>
          <LessonTools tool={tool} lesson={lesson} config={config} exitTo={exitTo} frame={frame} {...props} />
        </Suspense>
      )}
    </SideFrame>
  );
}
