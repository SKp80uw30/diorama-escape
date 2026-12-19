import puzzle from './puzzle.js';
import { build } from './scene.js';

export default {
  id: 'construction',
  title: 'Construction Site',
  hint: 'The site gate is locked and the job isn\'t finished. The gate key hangs from the crane.',
  slab: { hx: 8.5, hz: 5.6 },
  tall: 4.2,
  fit: [[-7.3, 6.7, -4.7]],   // the crane top
  winDelay: 1.6,
  puzzle,
  build,
};
