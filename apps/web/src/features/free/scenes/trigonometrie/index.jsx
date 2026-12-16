import Scene from '../Scene';
import { kiteScene } from './scene';
import { VOICE } from './voice';

/** A kite, its string and its height: where the sine comes from. */
export default function KiteScene({ after }) {
  return <Scene scene={kiteScene} voice={VOICE} folder="trigonometrie/voice" of="trigonometrie" after={after} />;
}
