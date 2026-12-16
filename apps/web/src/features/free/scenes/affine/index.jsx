import Scene from '../Scene';
import { tankScene } from './scene';
import { VOICE } from './voice';

/** A tank that fills beside its graph, on the same scale. */
export default function TankScene({ after }) {
  return <Scene scene={tankScene} voice={VOICE} folder="affine/voice" of="affine" after={after} />;
}
