// Type-level tests for the bundled declarations. Imports go through the
// package name, so the `exports` map and its `types` conditions are checked
// too. Compiled with `npm run test:types`, never executed.
import { useContext, useRef } from 'react';
import {
  config,
  CSSTransition,
  ReplaceTransition,
  SwitchTransition,
  Transition,
  TransitionGroup,
  type CSSTransitionProps,
  type TransitionProps,
  type TransitionStatus,
} from 'react-transition-group-next';
import TransitionSubpath, {
  ENTERED,
  type EnterHandler,
} from 'react-transition-group-next/Transition';
import CSSTransitionSubpath from 'react-transition-group-next/CSSTransition';
import TransitionGroupSubpath from 'react-transition-group-next/TransitionGroup';
import SwitchTransitionSubpath, {
  modes,
} from 'react-transition-group-next/SwitchTransition';
import ReplaceTransitionSubpath from 'react-transition-group-next/ReplaceTransition';
import TransitionGroupContext from 'react-transition-group-next/TransitionGroupContext';
import configSubpath from 'react-transition-group-next/config';

config.disabled = true;
configSubpath.disabled = false;

const status: TransitionStatus = ENTERED;
const mode: 'out-in' = modes.out;

// Without nodeRef the callbacks get the node first.
const withoutNodeRef = (
  <CSSTransition
    in
    appear
    timeout={{ appear: 100, enter: 200, exit: 300 }}
    classNames="fade"
    unmountOnExit
    onEnter={(node: HTMLElement, isAppearing: boolean) => {
      node.classList.toggle('x', isAppearing);
    }}
    onExited={(node: HTMLElement) => node.remove()}
    addEndListener={(node: HTMLElement, done: () => void) => {
      node.addEventListener('transitionend', done);
    }}
  >
    <div />
  </CSSTransition>
);

// With nodeRef the node is left out.
function WithNodeRef() {
  const nodeRef = useRef<HTMLDivElement>(null);
  return (
    <>
      <CSSTransition
        nodeRef={nodeRef}
        in
        timeout={200}
        classNames={{ enter: 'a', enterActive: 'b', exitDone: 'c' }}
        onEnter={(isAppearing: boolean) => void isAppearing}
        addEndListener={(done: () => void) => done()}
      >
        <div ref={nodeRef} />
      </CSSTransition>
      <Transition
        nodeRef={nodeRef}
        in
        timeout={200}
        // @ts-expect-error the node is not passed when nodeRef is set
        onEnter={(node: HTMLElement, isAppearing: boolean) => {}}
      >
        <div ref={nodeRef} />
      </Transition>
    </>
  );
}

// timeout is required unless addEndListener is given.
const missingTimeout = (
  // @ts-expect-error
  <Transition in>
    <div />
  </Transition>
);
const endListenerOnly = (
  <Transition
    in
    addEndListener={(node: HTMLElement, done: () => void) => done()}
  >
    <div />
  </Transition>
);

// Function child.
const functionChild = (
  <Transition in timeout={100}>
    {(state: TransitionStatus) => <div className={`fade-${state}`} />}
  </Transition>
);

const group = (
  <TransitionGroup component="ul" className="list" appear exit={false}>
    <CSSTransition key="a" timeout={100} classNames="item">
      <li />
    </CSSTransition>
  </TransitionGroup>
);
const groupWithoutWrapper = (
  <TransitionGroup component={null} childFactory={(child) => child}>
    <Transition key="a" timeout={100}>
      <span />
    </Transition>
  </TransitionGroup>
);

const switcher = (
  <SwitchTransition mode="in-out">
    <CSSTransition key="a" timeout={100} classNames="fade">
      <button />
    </CSSTransition>
  </SwitchTransition>
);

const replace = (
  <ReplaceTransition in onExited={(node) => node?.focus()}>
    <CSSTransition timeout={100} classNames="fade">
      <div />
    </CSSTransition>
    <CSSTransition timeout={100} classNames="fade">
      <div />
    </CSSTransition>
  </ReplaceTransition>
);

function UsesContext() {
  const value = useContext(TransitionGroupContext);
  return <span>{value?.isMounting ? 'mounting' : 'mounted'}</span>;
}

const props: CSSTransitionProps = { timeout: 1, classNames: 'x' };
const transitionProps: TransitionProps<HTMLDivElement> = {
  timeout: 1,
  onEnter: (isAppearing) => void isAppearing,
};
const handler: EnterHandler<undefined> = (node, isAppearing) =>
  void [node.tagName, isAppearing];

export const all = [
  status,
  mode,
  withoutNodeRef,
  WithNodeRef,
  missingTimeout,
  endListenerOnly,
  functionChild,
  group,
  groupWithoutWrapper,
  switcher,
  replace,
  UsesContext,
  props,
  transitionProps,
  handler,
  TransitionSubpath,
  CSSTransitionSubpath,
  TransitionGroupSubpath,
  SwitchTransitionSubpath,
  ReplaceTransitionSubpath,
];
