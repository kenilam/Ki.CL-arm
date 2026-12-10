import { CONE, FAN } from 'arm/controller/constants';

const DIRECTIONS = [
  [0, 0, 1],
  ...Array.from({ length: FAN.rings }, (_ring, ring) => {
    const tilt = (CONE * (ring + 1)) / FAN.rings;

    return Array.from({ length: FAN.around }, (_ray, ray) => {
      const turn = (2 * Math.PI * ray) / FAN.around;

      return [
        Math.sin(tilt) * Math.cos(turn),
        Math.sin(tilt) * Math.sin(turn),
        Math.cos(tilt),
      ];
    });
  }).flat(),
];

export { DIRECTIONS };
