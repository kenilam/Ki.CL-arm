/** At this share of every core, or over, every core is busy (D213). */
const BUSY = 0.9;

/** The slow notice's words for each kind of name an arm goes by (D223). */
const CONTEXTS = {
  station_name: 'slow_station',
  belt_name: 'slow_belt',
} as const;

export { BUSY, CONTEXTS };
