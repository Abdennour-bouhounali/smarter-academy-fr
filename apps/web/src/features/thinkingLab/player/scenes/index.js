/**
 * THE SCENE FAMILIES of the voiced challenges (THINKING_LAB.md « Voiced challenges »). A challenge names its family
 * (`voiced.scene.family`) and sets it (`props`); a family is ONE file here, drawn in code, that answers the player:
 * a `Scene` component whose ref gives `do(name, args)`, `act(name, args, ctx)` and `stop()`. The validator refuses a
 * challenge whose family has no file. A world per problem is not the plan: a new problem first looks for its family.
 */
import { Scene as well } from './well';
import { Scene as sheet } from './sheet';
import { Scene as tariffs } from './tariffs';
import { Scene as board } from './board';
import { Scene as target } from './target';
import { Scene as phrasebook } from './phrasebook';
import { Scene as pattern } from './pattern';
import { Scene as testbench } from './testbench';
import { Scene as pond } from './pond';
import { Scene as circle } from './circle';
import { Scene as shore } from './shore';
import { Scene as stairs } from './stairs';
import { Scene as ferry } from './ferry';
import { Scene as chocolate } from './chocolate';
import { Scene as scale } from './scale';
import { Scene as fence } from './fence';
import { Scene as bars } from './bars';
import { Scene as streets } from './streets';
import { Scene as square } from './square';
import { Scene as marks } from './marks';
import { Scene as shadow } from './shadow';
import { Scene as ladder } from './ladder';
import { Scene as hall } from './hall';
import { Scene as tags } from './tags';

export const SCENES = { well, sheet, tariffs, board, target, phrasebook, pattern, testbench, pond, circle, shore, stairs, ferry, chocolate, scale, fence, bars, streets, square, marks, shadow, ladder, hall, tags };
