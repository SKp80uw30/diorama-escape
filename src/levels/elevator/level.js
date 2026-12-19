import puzzle from './puzzle.js';
import { build } from './scene.js';

export default {
  id: 'elevator',
  title: 'Elevator Escape',
  hint: 'The lift is stuck between floors and the doors won\'t open. Someone left a note by the buttons.',
  slab: { hx: 3.8, hz: 3.0 },
  tall: 3.8,
  // the tops of the two walls and the lift cables above them
  fit: [[-3.8, 3.9, -3.0], [3.8, 3.9, -3.0], [-3.8, 3.9, 3.0], [0, 5.0, -2.8]],
  winDelay: 1.8,
  puzzle,
  build,
};
