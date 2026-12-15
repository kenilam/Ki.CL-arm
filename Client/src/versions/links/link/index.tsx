import React from 'react';

import classNames from 'classnames';

import * as Tb from 'react-icons/tb';

import { HyperLink, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { PRESETS } from 'arm/presets';

import { CLASS_NAME, type VERSIONS } from 'arm/versions/constants';
import { useVersionsContext } from 'arm/versions/context';

import './styles.scss';

const TO = {
  rules: { rules: '.', trial: '../trial' },
  trial: { rules: `../${PRESETS[0].id}`, trial: '.' },
};

const Link: React.FunctionComponent<{ id: (typeof VERSIONS)[number] }> = ({
  id,
}) => {
  const { t } = useTranslation('arm');
  const { current } = useVersionsContext();

  return (
    <ListItem>
      <HyperLink
        after={<Tb.TbCheck aria-hidden className={`${CLASS_NAME}__tick`} />}
        className={classNames(`${CLASS_NAME}__link`, 'kicl-border-radius-xs')}
        end
        to={TO[current][id]}
        unstyled
      >
        {t('version', { context: id })}
      </HyperLink>
    </ListItem>
  );
};

export { Link };
