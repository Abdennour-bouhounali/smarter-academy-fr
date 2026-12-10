import { useLearningViewer } from '../../learning/learningViewer';
import './notebookGame.css';

/**
 * THE LOOK OF A NOTEBOOK — `'game'` for a STUDENT (the hub's colours, letters and keys: `notebookGame.css`; owner,
 * 2026-12-09), nothing for anybody else: a teacher's own notebook keeps the plain look. The value goes on the
 * attribute `data-nb-look` of the notebook's window, of the key that opens it and of its small windows.
 */
export const useNotebookLook = () => (useLearningViewer().role === 'student' ? 'game' : undefined);
