import type { ButtonProps } from 'design/components';
import { useNavigate } from 'design/router';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

// Removing the preset that plays goes to the one it was made from; an address that names nothing goes to the root.
const useRemove = () => {
  const navigate = useNavigate();
  const { playing, preset, saved } = usePresetContext();
  const origin = saved.presets.find(({ id }) => {
    return id === preset.id;
  })?.origin;

  return {
    onClick: (() => {
      saved.discard(preset);

      return playing ? navigate(`../${origin ?? ''}`) : null;
    }) satisfies ButtonProps['onClick'],
  };
};

export { useRemove };
