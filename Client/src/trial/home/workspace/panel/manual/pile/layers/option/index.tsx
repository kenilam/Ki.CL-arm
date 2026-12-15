import React from 'react';

import { SelectItem } from 'design/components';

import type { LAYERS } from 'arm/trial/home/workspace/panel/manual/pile/layers/constants';

type Props = { layers: (typeof LAYERS)[number] };

const Option: React.FunctionComponent<Props> = ({ layers }) => {
  return <SelectItem value={String(layers)}>{layers}</SelectItem>;
};

export { Option };
