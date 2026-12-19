/**
 * Elevator Escape: the note shows three colours. Press those buttons in that
 * order by dropping the rubber mallet on them (a wrong button buzzes and resets).
 * The loose panel in the back wall comes free; lift it out and put it on the
 * floor, take the override key from behind it, and turn it in the keyswitch.
 */
export const BUTTONS = ['red', 'yellow', 'green', 'blue'];   // left to right on the panel
export const CODE = ['green', 'red', 'blue'];                // what the note shows
const step = (i) => `s${i + 1}`;

export default {
  items: {
    mallet: { count: 3 },                            // one mallet, but each press is a separate drop
    panel: { count: 1, requires: step(CODE.length - 1) },
    key: { count: 1, requires: 'panelOff' },
  },
  rules: [
    // the right button at the right moment advances the sequence
    ...CODE.map((color, i) => ({
      on: 'enter', zone: `btn-${color}`, tag: 'mallet',
      when: { flag: i ? step(i - 1) : [], not: step(i) },
      do: [['set', step(i)], ['fx', 'press', color], ...(i === CODE.length - 1
        ? [['fx', 'unlock'], ['fx', 'hint', 'Ding! Clunk... the panel in the back wall has come loose.']]
        : [['fx', 'hint', `Ding! ${i + 1} of ${CODE.length}.`]])],
    })),
    // the button just pressed, pressed again (or the mallet bouncing on it): nothing happens
    ...CODE.slice(0, -1).map((color, i) => ({
      on: 'enter', zone: `btn-${color}`, tag: 'mallet', when: { flag: step(i), not: step(i + 1) }, do: [],
    })),
    // anything else before the code is done buzzes and starts again
    ...BUTTONS.map((color) => ({
      on: 'enter', zone: `btn-${color}`, tag: 'mallet', when: { not: step(CODE.length - 1) },
      do: [['clear', 's1'], ['clear', 's2'], ['fx', 'buzz', color], ['fx', 'hint', 'BZZZT! Wrong button. The sequence resets.']],
    })),
    { on: 'enter', zone: 'floor', tag: 'panel', when: { not: 'panelOff' },   // once, even if it bounces
      do: [['set', 'panelOff'], ['fx', 'panelOff'], ['fx', 'hint', 'Behind the panel: a key marked OVERRIDE.']] },
    { on: 'enter', zone: 'override', tag: 'key', do: [['fx', 'consume'], ['fx', 'openDoors'], ['win']] },
  ],
};
