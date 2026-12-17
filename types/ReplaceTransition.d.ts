// Type definitions for react-transition-group-next.
// Not part of @types/react-transition-group 4.4.12; written for this fork by
// Spidergy07, 2026, in the same style.

import { Component, ReactElement } from 'react';
import { TransitionActions, TransitionProps } from './Transition';

type ReplaceHandler = (node?: HTMLElement | null) => void;

export interface ReplaceTransitionProps extends TransitionActions {
  /**
   * `true` shows the first child, `false` replaces it with the second one.
   */
  in: boolean;

  /**
   * Exactly two transition components (`Transition` or `CSSTransition`).
   */
  children: [
    ReactElement<TransitionProps<any>>,
    ReactElement<TransitionProps<any>>,
  ];

  /**
   * Wrapper element, like `TransitionGroup`'s `component` prop.
   */
  component?: any;

  /**
   * Called when the first child enters. Receives no node when the child
   * uses `nodeRef`. On React <= 18 the node is the first DOM node rendered
   * by `ReplaceTransition` (same as 4.4.5); on React 19 it is the node of
   * the transitioning child.
   */
  onEnter?: ReplaceHandler | undefined;
  onEntering?: ReplaceHandler | undefined;
  onEntered?: ReplaceHandler | undefined;

  /**
   * Called when the second child replaces the first one. Same node rules as
   * `onEnter`.
   */
  onExit?: ReplaceHandler | undefined;
  onExiting?: ReplaceHandler | undefined;
  onExited?: ReplaceHandler | undefined;

  [prop: string]: any;
}

/**
 * The `<ReplaceTransition>` component is a specialized `Transition` component
 * that animates between two children.
 *
 * ```jsx
 * <ReplaceTransition in>
 *   <Fade><div>I appear first</div></Fade>
 *   <Fade><div>I replace the above</div></Fade>
 * </ReplaceTransition>
 * ```
 */
declare class ReplaceTransition extends Component<ReplaceTransitionProps> {}

export default ReplaceTransition;
