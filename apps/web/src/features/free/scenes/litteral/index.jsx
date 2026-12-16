import Scene from '../Scene';
import { landScene } from './scene';
import { VOICE } from './voice';

/** A piece of land made bigger, then cut: developing and factorising are two ways to measure it. */
export default function LandScene({ after }) {
  return <Scene scene={landScene} voice={VOICE} folder="litteral/voice" of="litteral" after={after} />;
}
