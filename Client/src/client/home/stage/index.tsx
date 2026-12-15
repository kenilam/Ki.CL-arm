import React from 'react';

import classNames from 'classnames';

import { Frame } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Back } from 'arm/back';
import { CLASS_NAME } from 'arm/constants';
import { Canvas } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { StageProvider } from './context';
import { Controls } from './controls';
import { Notices } from './notices';
import { Scene } from './scene';
import { Stays } from './stays';

import './styles.scss';

const Stage: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { remote } = useHomeContext();

  return (
    <StageProvider>
      <Frame>
        {/* The frame's own element: the canvas sizes itself to fill it. */}
        <figure
          className={classNames(
            CLASS_NAME,
            { [`${CLASS_NAME}--remote`]: remote.side.on === 'remote' },
            // Dragging turns the view and pinching zooms it, so the page must not.
            'kicl-overscroll-behavior-none',
            'kicl-position-relative',
            'kicl-touch-action-none',
            'kicl-user-select-none'
          )}
        >
          <Canvas
            aria-label={t('scene')}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
            role='img'
            shadows='variance'
          >
            <Scene />
          </Canvas>
          <Notices />
          <Stays />
          <Back />
          <Controls />
        </figure>
      </Frame>
    </StageProvider>
  );
};

export { Stage };
