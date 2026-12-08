import { useCallback, useState } from 'react';

import type { Subject } from './types';

const keyOf = (subject: Subject) => {
  return JSON.stringify(subject);
};

// The panel asks for a picture by what it shows; the floor's studio draws each one once and hands it back (D114).
const usePicturesContext = () => {
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const [wanted, setWanted] = useState<Subject[]>([]);

  return {
    wanted,
    pictureOf: (subject: Subject): string | null => {
      return pictures[keyOf(subject)] ?? null;
    },
    want: useCallback((subject: Subject) => {
      setWanted((list) => {
        return list.some((one) => {
          return keyOf(one) === keyOf(subject);
        })
          ? list
          : [...list, subject];
      });
    }, []),
    took: useCallback((subject: Subject, url: string) => {
      setPictures((drawn) => {
        return { ...drawn, [keyOf(subject)]: url };
      });
      setWanted((list) => {
        return list.filter((one) => {
          return keyOf(one) !== keyOf(subject);
        });
      });
    }, []),
  };
};

export { usePicturesContext };
export type { Subject };
