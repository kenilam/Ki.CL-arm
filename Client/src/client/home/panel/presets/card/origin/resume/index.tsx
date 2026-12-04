import React from 'react';

import { Badge, HyperLink } from 'design/components';
import { useTranslation } from 'design/hooks';

// The draft plays at the root, so the badge goes back to it.
const Resume: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <HyperLink className='kicl-display-grid' to='..' unstyled>
      <Badge level='confirm' size='small'>
        {t('preset_origin')}
      </Badge>
    </HyperLink>
  );
};

export { Resume };
