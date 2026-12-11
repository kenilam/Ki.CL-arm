import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useOpen } from 'arm/client/home/stage/controls/stats/use-open';

// On a narrow screen the pill would run under the buttons beside it, so the readout's icon stands in for it, named in its hint (D186).
const Narrow: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <Button
      {...useOpen()}
      aria-label={t('stats_label')}
      block
      variant='secondary'
    >
      <Tb.TbChartDots aria-hidden />
    </Button>
  );
};

export { Narrow };
