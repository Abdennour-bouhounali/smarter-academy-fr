import Scene from '../Scene';
import { pythagoreScene } from '../../../site/pythagore/scene';
import { VOICE } from '../../../site/pythagore/voice';

/** The scene of /methode, two squares cut to fill the big one: here it goes on to the page, not to the account. */
export default function PythagoreChapter({ after }) {
  return <Scene scene={pythagoreScene} voice={VOICE} folder="pythagore/voice" of="pythagore" after={after} />;
}
