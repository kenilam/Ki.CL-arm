import type { useSetupContext } from 'arm/client/home/context/value/setup-context';

// A run is known by the preset it started from: its saved name if it has one, and whether it played as the draft.
const from = ({
  draft,
  preset,
  saved,
}: Pick<ReturnType<typeof useSetupContext>, 'draft' | 'preset' | 'saved'>) => {
  const id = preset?.id ?? draft.value?.origin ?? '';

  return {
    preset: id,
    name: saved.presets.find((one) => {
      return one.id === id;
    })?.name,
    changed: !preset,
  };
};

export { from };
