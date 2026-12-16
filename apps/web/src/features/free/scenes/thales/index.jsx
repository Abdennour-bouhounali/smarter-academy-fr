import Scene from '../Scene';
import { thalesScene } from './scene';
import { VOICE } from './voice';

/** A pyramid measured with its shadow: the first thing on the Thalès page. */
export default function ThalesScene({ after }) {
  return <Scene scene={thalesScene} voice={VOICE} folder="thales/voice" of="thales" after={after} />;
}
