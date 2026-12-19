/**
 * Construction Site: power the generator, fill the bucket at the mixer, pour
 * the concrete into the hole in the upper floor, fix the crane with the wrench,
 * and the crane lowers the gate key. The key opens the site gate.
 */
export default {
  items: {
    battery: { count: 1 },
    bucket: { count: 1 },
    concrete: { count: 1, requires: 'filled' },   // the bucket, once it is full
    wrench: { count: 1 },
    key: { count: 1, requires: 'keyDropped' },
  },
  rules: [
    { on: 'enter', zone: 'generator', tag: 'battery',
      do: [['fx', 'consume'], ['set', 'power'], ['fx', 'powerOn'], ['fx', 'hint', 'The generator coughs into life and the cement mixer starts turning.']] },
    { on: 'enter', zone: 'chute', tag: 'bucket', when: { flag: 'power' },
      do: [['set', 'filled'], ['fx', 'fill'], ['fx', 'hint', 'The bucket is full of wet concrete.']] },
    { on: 'enter', zone: 'chute', tag: 'bucket', do: [['fx', 'hint', 'The mixer is silent. It has no power.']] },
    { on: 'enter', zone: 'formwork', tag: 'concrete',
      do: [['fx', 'consume'], ['set', 'floorDone'], ['fx', 'pour'], ['fx', 'hint', 'The hole in the upper floor is filled. The floor is finished.']] },
    { on: 'enter', zone: 'craneBolt', tag: 'wrench',
      do: [['fx', 'consume'], ['set', 'craneFixed'], ['fx', 'fixCrane'], ['fx', 'hint', 'The crane\'s loose bolt is tightened.']] },
    { when: { flag: ['floorDone', 'craneFixed'] },
      do: [['set', 'keyDropped'], ['fx', 'craneDrop'], ['fx', 'hint', 'The crane swings over the new floor and lowers something shiny.']] },
    { on: 'enter', zone: 'gate', tag: 'key', do: [['fx', 'consume'], ['fx', 'openGate'], ['win']] },
  ],
};
