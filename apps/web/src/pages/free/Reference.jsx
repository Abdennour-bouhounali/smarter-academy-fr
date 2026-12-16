import { useLocation } from 'react-router-dom';
import PaperPage from '../../features/free/PaperPage';

/** /sujets-de-reference-brevet-maths/n1, n2 — one of the ministry's papers, sat and corrected like ours. */
export default function Reference() {
  const kind = `officiel-${useLocation().pathname.match(/\/n(\d+)\/?$/)[1]}`;
  return <PaperPage key={kind} kind={kind} />;
}
