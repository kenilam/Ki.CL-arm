import React from 'react';

import { Trans, useTranslation } from 'design/hooks';

import type { Line } from 'arm/client/home/context';

import { Pallet } from 'arm/client/home/say/pallet';
import { say } from 'arm/client/home/say/say';

// One wording for a line's status, in its badge in the log and over its arm on the floor (D142).
const Status: React.FunctionComponent<{
  line: Pick<Line, 'key' | 'names' | 'values'>;
}> = ({ line }) => {
  const { i18n, t } = useTranslation('arm');

  return (
    <Trans
      components={{
        receival: <Pallet pallet={line.names.receival} />,
      }}
      context={line.key}
      i18nKey='status'
      t={t}
      values={say({ language: i18n.language, t })(line).values}
    />
  );
};

export { Status };
