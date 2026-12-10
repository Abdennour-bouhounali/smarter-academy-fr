/**
 * « Le food-truck de Léa » — the flat world `food-truck`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountFoodTruck`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `food-truck`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountFoodTruck } from './engine';

export default function FoodTruck(props) {
  return <SlabYard {...props} mount={mountFoodTruck} world="food-truck" slot="food-truck" />;
}
