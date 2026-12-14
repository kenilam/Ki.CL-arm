import { useEffect } from 'react';

import { type Subject, useHomeContext } from 'arm/client/home/context';

const usePicture = (subject: Subject) => {
  const { pictureOf, want } = useHomeContext();
  const picture = pictureOf(subject);

  useEffect(() => {
    if (!picture) {
      want(subject);
    }
  });

  return picture;
};

export { usePicture };
