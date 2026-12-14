import { useSyncExternalStore } from 'react';

import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

// The performance readout as the page last told it, and its figures written as the visitor's language writes them (D186). The pill in the frame's corner and the panel's readout both read it.
const useReadout = () => {
  const { i18n, t } = useTranslation('arm');
  const { stats } = useHomeContext();
  const readout = useSyncExternalStore(stats.subscribe, stats.read);
  const language = i18n.language;
  const formats = {
    count: new Intl.NumberFormat(language, { maximumFractionDigits: 0 }),
    tenths: new Intl.NumberFormat(language, { maximumFractionDigits: 1 }),
    pace: new Intl.NumberFormat(language, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    share: new Intl.NumberFormat(language, {
      style: 'percent',
      maximumFractionDigits: 0,
    }),
    duration: new Intl.NumberFormat(language, {
      style: 'unit',
      unit: 'millisecond',
      maximumFractionDigits: 1,
    }),
    memory: new Intl.NumberFormat(language, {
      style: 'unit',
      unit: 'megabyte',
      maximumFractionDigits: 0,
    }),
  };

  return {
    readout,
    format: {
      count: (value: number) => {
        return formats.count.format(value);
      },
      tenths: (value: number) => {
        return formats.tenths.format(value);
      },
      share: (value: number) => {
        return formats.share.format(value);
      },
      duration: (value: number) => {
        return formats.duration.format(value);
      },
      memory: (bytes: number) => {
        return formats.memory.format(bytes / 1e6);
      },
      pace: (value: number | null) => {
        return value === null
          ? t('stats_paused')
          : t('stats_pace_value', { value: formats.pace.format(value) });
      },
    },
  };
};

export { useReadout };
