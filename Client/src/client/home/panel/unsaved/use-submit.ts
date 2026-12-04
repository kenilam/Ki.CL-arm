import type React from 'react';

import { useFloorContext } from 'arm/client/home/context';

const useSubmit = () => {
  const { obstacles, save } = useFloorContext();

  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save({
      name: String(new FormData(event.currentTarget).get('name')),
      obstacles,
    });
  };
};

export { useSubmit };
