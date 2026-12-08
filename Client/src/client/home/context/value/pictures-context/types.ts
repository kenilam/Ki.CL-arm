// What a picture in the panel shows: the arm, a pallet's pile as its slot builds it for that many cases, or a belt that many cells long with its pickup arm.
type Subject =
  | { kind: 'arm' }
  | { kind: 'pallet'; id: string; count: number }
  | { kind: 'belt'; length: number };

export type { Subject };
