import React from 'react';

import * as Tb from 'react-icons/tb';

import { InputGroup, InputGroupInput } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

import { Arm } from './arm';

// A badge for each arm followed, beside the text typed (D136). The field holds what's typed and the address follows it, since the address changes too late to hold the field.
const Search: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { followed, search, setSearch } = useHomeContext();

  return (
    <InputGroup aria-label={t('log_search')} wrap>
      <Tb.TbSearch aria-hidden />
      {followed.map((arm) => {
        return <Arm arm={arm} key={arm} />;
      })}
      <InputGroupInput
        aria-label={t('log_search')}
        onChange={({ target }) => {
          setSearch(target.value);
        }}
        defaultValue={search}
        placeholder={t('log_search_placeholder')}
        type='search'
      />
    </InputGroup>
  );
};

export { Search };
