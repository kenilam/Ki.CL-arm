import React from 'react';

import classNames from 'classnames';

import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import './styles.scss';

const KINDS = ['fps', 'sim', 'mem'] as const;

// A measure's short name in its own colour, written out on hover, the same in the frame's pill and the panel's readout (D186).
const Measure: React.FunctionComponent<{
  kind: (typeof KINDS)[number];
}> = ({ kind }) => {
  const { t } = useTranslation('arm');

  return (
    <abbr
      className={classNames(
        `${CLASS_NAME}__measure`,
        `${CLASS_NAME}__measure--${kind}`,
        'kicl-font-weight-bold'
      )}
      title={t('stats_title', { context: kind })}
    >
      {t('stats_short', { context: kind })}
    </abbr>
  );
};

export { Measure };
