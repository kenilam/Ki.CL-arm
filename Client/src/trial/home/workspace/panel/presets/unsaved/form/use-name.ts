import { useState } from 'react';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { useCurrent } from 'arm/trial/home/workspace/panel/use-current';

const useName = () => {
  const { save } = useWorkspaceContext();
  const current = useCurrent();
  const [name, setName] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    save(current(), name);
    setName('');
  };

  return { name, setName, submit };
};

export { useName };
