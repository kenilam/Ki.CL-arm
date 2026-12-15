import type { RefObject } from 'react';

import type { Solid } from './workspace/context/solid';

import type { Note } from './workspace/context/spec';

import type { Pile } from './workspace/context/stack';

import type { Shape } from './workspace/context/obstacles';

type Setup = { obstacles: Solid[]; pile: Pile; stacks: 1 | 2 };

type Shipped = 'crowded' | 'open_floor' | 'standard' | 'two_stacks';

type Preset = Setup & { id: string; saved?: boolean } & (
    { context: Shipped; name?: never } | { context?: never; name: string }
  );

type Step =
  | Note
  | {
      context:
        | `started_${Shipped}`
        | 'added'
        | 'felt'
        | 'found'
        | 'removed'
        | 'saved'
        | 'started'
        | 'started_manual';
      values?: Note['values'];
    };

/**
 * One step in the log: what happened (`step_<context>` in the copy), when (milliseconds since 1970, so it
 * reads right after a reload), and how it went, which colours its dot.
 */
type Entry = {
  id: number;
  at: number;
  run: number;
  start?: boolean;
  level?: 'confirm' | 'error' | 'info' | 'warning';
  note: Step;
};

type Draft = Pick<Setup, 'pile' | 'stacks'>;

/**
 * The running cell, as the panel reaches it: the obstacles as they stand, and
 * a way to ask the stage for a shape. Each run's cell attaches itself here,
 * so the panel outlives the runs instead of being built again with each.
 */
type Cell = {
  ask: (shape: Shape) => void;
  busy: () => boolean;
  obstacles: RefObject<Solid[]>;
};

export type { Cell, Draft, Entry, Preset, Setup, Step };
