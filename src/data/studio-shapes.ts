/** The studio emblem, expressed once for SVG artwork and the extruded network model. */
export const studioPuzzleCommands = [
  ['M',37,67], ['L',105,67], ['C',99,49,111,34,129,34],
  ['C',146,34,160,50,153,67], ['L',226,67], ['L',226,129],
  ['C',208,123,192,136,192,153], ['C',192,170,208,184,226,177],
  ['L',226,241], ['L',158,241], ['C',164,223,151,208,134,208],
  ['C',117,208,104,223,110,241], ['L',37,241], ['L',37,177],
  ['C',19,183,3,170,3,153], ['C',3,136,19,123,37,129], ['Z'],
] as const;
export const studioPuzzlePath = studioPuzzleCommands.map(([op,...coords])=>op+coords.join(' ')).join(' ');
