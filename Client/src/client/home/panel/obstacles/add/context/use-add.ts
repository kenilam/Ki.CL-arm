import { useState } from 'react';

import * as place from 'arm/hub/room';

import {
  SHAPES,
  type Shape,
  type Size,
  sized,
  useFloorContext,
  useRoom,
} from 'arm/client/home/context';

// The shape about to be added and its size, starting at the shape's own, and whether there's room for it anywhere on the floor (D70).
const useAdd = () => {
  const { obstacles } = useFloorContext();
  const room = useRoom();
  const [shape, setShape] = useState<Shape>('block');
  const [size, setSize] = useState<Size>([...SHAPES.block]);
  const fits = (kind: Shape, at: Size) => {
    const box = sized({ obstacles, shape: kind, size: at });

    return place.nearest(room(), box, { x: 0, z: 0 }) !== null;
  };

  return {
    shape,
    size,
    room: fits(shape, size),
    roomFor: (kind: Shape) => {
      return fits(kind, [...SHAPES[kind]]);
    },
    choose: (kind: Shape) => {
      setShape(kind);
      setSize([...SHAPES[kind]]);
    },
    resize: (axis: number, value: number) => {
      setSize(
        size.map((one, at) => {
          return at === axis ? value : one;
        }) as Size
      );
    },
  };
};

export { useAdd };
