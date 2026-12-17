// Type definitions for react-transition-group-next.
// Ported from @types/react-transition-group 4.4.12 (DefinitelyTyped, MIT License,
// Copyright (c) Microsoft Corporation; by Karol Janyst, Epskampie, Masafumi Koba,
// Ben Grynhaus). See LICENSE-DefinitelyTyped. Changes by Spidergy07, 2026.

export { default as config } from './config';
export { default as CSSTransition } from './CSSTransition';
export { default as ReplaceTransition } from './ReplaceTransition';
export { default as SwitchTransition } from './SwitchTransition';
export { default as Transition, TransitionStatus } from './Transition';
export { default as TransitionGroup } from './TransitionGroup';

export type {
  CSSTransitionClassNames,
  CSSTransitionProps,
} from './CSSTransition';
export type { ReplaceTransitionProps } from './ReplaceTransition';
export type { SwitchTransitionProps } from './SwitchTransition';
export type {
  EndHandler,
  EnterHandler,
  ExitHandler,
  TransitionActions,
  TransitionChildren,
  TransitionProps,
} from './Transition';
export type { TransitionGroupProps } from './TransitionGroup';
