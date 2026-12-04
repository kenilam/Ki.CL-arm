import React from 'react';

import * as Tb from 'react-icons/tb';

import { HyperLink } from 'design/components';
import { useTranslation } from 'design/hooks';

// The draft plays at the root, so this goes back to it.
const Resume: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');

  return (
    <HyperLink
      aria-label={t('preset_resume')}
      lookLikeButton
      size='small'
      to='..'
      variant='secondary'
    >
      <Tb.TbArrowBackUp aria-hidden />
    </HyperLink>
  );
};

export { Resume };
