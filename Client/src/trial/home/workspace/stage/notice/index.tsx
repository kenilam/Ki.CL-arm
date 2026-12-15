import React from 'react';

import classNames from 'classnames';

import { Animation, Badge } from 'design/components';

import * as Tb from 'react-icons/tb';

import { useTranslation } from 'design/hooks';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';
import { toElement } from 'arm/trial/home/workspace/stage/overlays';

/**
 * The badge over what the arm can't do. It is the page's `Alert` that screen
 * readers hear; this one is for the eye, and lets clicks through to the scene.
 */
const Notice: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { skipped, stopped } = useStageContext();

  if (!skipped && !stopped) {
    return null;
  }

  const level = stopped ? 'error' : 'warning';

  return (
    <Animation property='slide-from-bottom'>
      <Badge
        aria-hidden
        className={classNames(
          'kicl-inset-block-start-0',
          'kicl-inset-inline-start-0',
          'kicl-pointer-events-none',
          'kicl-position-absolute',
          'kicl-text-nowrap'
        )}
        level={level}
        ref={toElement('notice')}
        size='small'
        style={{ visibility: 'hidden' }}
        variant='ghost'
      >
        {/* A status dot in the level's colour; the outline's text is the page's. */}
        <Tb.TbCircleFilled aria-hidden className={`kicl-color-${level}`} />
        {stopped ? t('stopped', { context: 'message' }) : t('skipped')}
      </Badge>
    </Animation>
  );
};

export { Notice };
