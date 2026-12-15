import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const usePlay = (id: string) => {
  const { active, presets, start } = useWorkspaceContext();

  const play = () => {
    const preset = presets.find((each) => {
      return each.id === id;
    });

    if (!preset) {
      return;
    }

    start(preset);
  };

  return { current: id === active, play };
};

export { usePlay };
