import type React from 'react';

import { useHomeContext } from 'arm/client/home/context';

const useSubmit = () => {
  const { save } = useHomeContext();

  const onSubmit: React.ComponentProps<'form'>['onSubmit'] = (event) => {
    event.preventDefault();
    save({ name: String(new FormData(event.currentTarget).get('name')) });
  };

  return { onSubmit };
};

export { useSubmit };
