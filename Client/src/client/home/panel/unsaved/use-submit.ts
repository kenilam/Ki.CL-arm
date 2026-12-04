import type React from 'react';

import { useHomeContext } from 'arm/client/home/context';

const useSubmit = () => {
  const { obstacles, save } = useHomeContext();

  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save({
      name: String(new FormData(event.currentTarget).get('name')),
      obstacles,
    });
  };
};

export { useSubmit };
