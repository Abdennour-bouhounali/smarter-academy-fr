import { useLocation } from 'react-router-dom';
import PaperPage from '../../features/free/PaperPage';

/** /brevet-blanc-maths/n1, n2, n3 — one of our papers. */
export default function BrevetBlanc() {
  const kind = `exam-${useLocation().pathname.match(/\/n(\d+)\/?$/)[1]}`;
  return <PaperPage key={kind} kind={kind} />;
}
