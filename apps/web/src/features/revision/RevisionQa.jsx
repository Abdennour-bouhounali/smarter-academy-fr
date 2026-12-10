/** DEV ONLY (`/__qa/revision/:lessonId`): the student's revision page with no account, to look at it and to walk it. */
import { useParams } from 'react-router-dom';
import RevisionDeck from './RevisionDeck';
import { useDeck } from './useDeck';

export default function RevisionQa() {
  const { lessonId } = useParams();
  const deck = useDeck(lessonId);
  return deck ? <RevisionDeck key={lessonId} lessonId={lessonId} deck={deck} /> : null;
}
