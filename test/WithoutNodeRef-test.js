// Behavior without `nodeRef`, which crashed on React 19 in
// react-transition-group 4.4.5 (reactjs/react-transition-group#918).
// Runs on React 19 (`npm run test:react19`) and React 18
// (`npm run test:react18`). The test setup fails any test that logs to
// console.error or console.warn unless the test takes the message itself.
import React from 'react';
import ReactDOM from 'react-dom';

import { act, render } from './utils';

import Transition from '../src/Transition';
import CSSTransition from '../src/CSSTransition';
import SwitchTransition from '../src/SwitchTransition';
import TransitionGroup from '../src/TransitionGroup';
import ReplaceTransition from '../src/ReplaceTransition';

const isReact19 = parseInt(React.version, 10) >= 19;

// Children that are not DOM elements still go through findDOMNode on React
// <= 18, like 4.4.5. React 18.3 logs a deprecation error for that, once per
// component name, so a test may or may not see it depending on order.
function allowFindDOMNodeDeprecation() {
  if (isReact19) return;
  for (const message of takeConsoleCalls('error')) {
    expect(message).toMatch(/findDOMNode is deprecated/);
  }
}

// Each transition step schedules the next timer from a setState callback, so
// keep going until nothing is pending.
function flush() {
  for (let i = 0; i < 20 && jest.getTimerCount() > 0; i++) {
    act(() => {
      jest.runAllTimers();
    });
  }
  expect(jest.getTimerCount()).toBe(0);
}

// Records every callback with the node it got and the class names on that
// node at that moment.
function recorder() {
  const log = [];
  const entry = (name) => (node, appearing) => {
    log.push({
      name,
      id: node ? node.id : node,
      appearing,
      className: node ? node.className : null,
    });
  };
  return {
    log,
    names: () => log.map((e) => (e.id ? `${e.name}:${e.id}` : e.name)),
    handlers: {
      onEnter: entry('onEnter'),
      onEntering: entry('onEntering'),
      onEntered: entry('onEntered'),
      onExit: entry('onExit'),
      onExiting: entry('onExiting'),
      onExited: entry('onExited'),
    },
  };
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('test environment', () => {
  it('runs on the React version this config is for', () => {
    expect(parseInt(React.version, 10)).toBe(__REACT_MAJOR__);
    expect(parseInt(ReactDOM.version, 10)).toBe(__REACT_MAJOR__);
    expect(typeof ReactDOM.findDOMNode).toBe(
      __REACT_MAJOR__ >= 19 ? 'undefined' : 'function',
    );
  });
});

describe('Transition without nodeRef', () => {
  it('passes the child node to every callback, in order', () => {
    const r = recorder();
    const { setProps } = render(
      <Transition in appear timeout={10} {...r.handlers}>
        <div id="a" />
      </Transition>,
    );
    flush();
    setProps({ in: false });
    flush();
    setProps({ in: true });
    flush();

    expect(
      r.log.map(({ name, id, appearing }) => [name, id, appearing]),
    ).toEqual([
      ['onEnter', 'a', true],
      ['onEntering', 'a', true],
      ['onEntered', 'a', true],
      ['onExit', 'a', undefined],
      ['onExiting', 'a', undefined],
      ['onExited', 'a', undefined],
      ['onEnter', 'a', false],
      ['onEntering', 'a', false],
      ['onEntered', 'a', false],
    ]);
  });

  it('passes the node to addEndListener', () => {
    const nodes = [];
    render(
      <Transition
        in
        appear
        addEndListener={(node, done) => {
          nodes.push(node.id);
          done();
        }}
      >
        <div id="a" />
      </Transition>,
    );
    flush();
    expect(nodes).toEqual(['a']);
  });

  it('works with a function child', () => {
    const r = recorder();
    const { container, setProps } = render(
      <Transition in={false} timeout={10} {...r.handlers}>
        {(status) => <div id="a">{status}</div>}
      </Transition>,
    );
    expect(container.textContent).toBe('exited');
    setProps({ in: true });
    expect(container.textContent).toBe('entering');
    flush();
    expect(container.textContent).toBe('entered');
    expect(r.names()).toEqual(['onEnter:a', 'onEntering:a', 'onEntered:a']);
  });

  it('works with a forwardRef child', () => {
    const Box = React.forwardRef((props, ref) => (
      <section ref={ref} {...props} />
    ));
    const r = recorder();
    render(
      <Transition in appear timeout={0} {...r.handlers}>
        <Box id="fwd" />
      </Transition>,
    );
    flush();
    allowFindDOMNodeDeprecation();
    expect(r.names()).toEqual([
      'onEnter:fwd',
      'onEntering:fwd',
      'onEntered:fwd',
    ]);
  });

  (isReact19 ? it : it.skip)(
    'works with a React 19 function component that passes `ref` as a prop',
    () => {
      function Box({ ref, ...props }) {
        return <section ref={ref} {...props} />;
      }
      const r = recorder();
      render(
        <Transition in appear timeout={0} {...r.handlers}>
          <Box id="prop-ref" />
        </Transition>,
      );
      flush();
      expect(r.names()).toEqual([
        'onEnter:prop-ref',
        'onEntering:prop-ref',
        'onEntered:prop-ref',
      ]);
    },
  );

  it('does not log anything in StrictMode', () => {
    // React 18 logs an error for every findDOMNode call in StrictMode, so this
    // also proves the ref path is used for DOM element children.
    const r = recorder();
    const { setProps } = render(
      <React.StrictMode>
        <CSSTransition in appear classNames="fade" timeout={10} {...r.handlers}>
          <div id="strict" />
        </CSSTransition>
      </React.StrictMode>,
    );
    flush();
    setProps({
      children: (
        <CSSTransition
          in={false}
          classNames="fade"
          timeout={10}
          {...r.handlers}
        >
          <div id="strict" />
        </CSSTransition>
      ),
    });
    flush();
    expect(r.names()).toContain('onExited:strict');
  });
});

describe('CSSTransition without nodeRef', () => {
  it('applies class names in the right order', () => {
    const r = recorder();
    const { setProps } = render(
      <CSSTransition in appear classNames="fade" timeout={10} {...r.handlers}>
        <div id="a" className="box" />
      </CSSTransition>,
    );
    flush();
    setProps({ in: false });
    flush();
    setProps({ in: true });
    flush();

    expect(r.log.map(({ name, className }) => [name, className])).toEqual([
      ['onEnter', 'box fade-appear'],
      ['onEntering', 'box fade-appear fade-appear-active'],
      ['onEntered', 'box fade-appear-done fade-enter-done'],
      ['onExit', 'box fade-exit'],
      ['onExiting', 'box fade-exit fade-exit-active'],
      ['onExited', 'box fade-exit-done'],
      ['onEnter', 'box fade-enter'],
      ['onEntering', 'box fade-enter fade-enter-active'],
      ['onEntered', 'box fade-enter-done'],
    ]);
  });

  it('supports object classNames', () => {
    const r = recorder();
    const { setProps } = render(
      <CSSTransition
        in={false}
        classNames={{
          enter: 'e',
          enterActive: 'ea',
          enterDone: 'ed',
          exit: 'x',
          exitActive: 'xa',
          exitDone: 'xd',
        }}
        timeout={10}
        {...r.handlers}
      >
        <div id="a" />
      </CSSTransition>,
    );
    setProps({ in: true });
    flush();
    setProps({ in: false });
    flush();
    expect(r.log.map((e) => e.className)).toEqual([
      'e',
      'e ea',
      'ed',
      'x',
      'x xa',
      'xd',
    ]);
  });

  it('mounts and unmounts with mountOnEnter and unmountOnExit', () => {
    const r = recorder();
    const { container, setProps } = render(
      <CSSTransition
        in={false}
        mountOnEnter
        unmountOnExit
        classNames="fade"
        timeout={10}
        {...r.handlers}
      >
        <div id="lazy" />
      </CSSTransition>,
    );
    expect(container.innerHTML).toBe('');

    setProps({ in: true });
    expect(container.querySelector('#lazy').className).toBe(
      'fade-enter fade-enter-active',
    );
    flush();
    expect(container.querySelector('#lazy').className).toBe('fade-enter-done');

    setProps({ in: false });
    expect(container.querySelector('#lazy').className).toBe(
      'fade-exit fade-exit-active',
    );
    flush();
    expect(container.innerHTML).toBe('');

    setProps({ in: true });
    flush();
    expect(container.querySelector('#lazy').className).toBe('fade-enter-done');

    expect(r.names()).toEqual([
      'onEnter:lazy',
      'onEntering:lazy',
      'onEntered:lazy',
      'onExit:lazy',
      'onExiting:lazy',
      'onExited:lazy',
      'onEnter:lazy',
      'onEntering:lazy',
      'onEntered:lazy',
    ]);
  });
});

describe("the child's own ref", () => {
  it('still receives the node when it is an object ref', () => {
    const ref = React.createRef();
    const nodes = [];
    const { setProps } = render(
      <CSSTransition
        in
        appear
        unmountOnExit
        classNames="fade"
        timeout={10}
        onEntered={(node) => nodes.push(node)}
      >
        <div id="obj" ref={ref} />
      </CSSTransition>,
    );
    flush();
    expect(ref.current).not.toBeNull();
    expect(ref.current.id).toBe('obj');
    expect(nodes[0]).toBe(ref.current);

    setProps({ in: false });
    flush();
    expect(ref.current).toBeNull();
  });

  it('still receives the node when it is a callback ref, without extra calls', () => {
    const ref = jest.fn();
    const nodes = [];
    const { setProps } = render(
      <CSSTransition
        in
        appear
        unmountOnExit
        classNames="fade"
        timeout={10}
        onEntered={(node) => nodes.push(node)}
      >
        <div id="cb" ref={ref} />
      </CSSTransition>,
    );
    flush();
    expect(ref).toHaveBeenCalledTimes(1);
    const node = ref.mock.calls[0][0];
    expect(node.id).toBe('cb');
    expect(nodes[0]).toBe(node);

    // Re-rendering and transitioning must not detach and re-attach the ref.
    setProps({ timeout: 20 });
    expect(ref).toHaveBeenCalledTimes(1);

    setProps({ in: false });
    flush();
    expect(ref).toHaveBeenCalledTimes(2);
    expect(ref.mock.calls[1][0]).toBeNull();
  });

  it('still receives the node when the ref is on a function child result', () => {
    const ref = React.createRef();
    const nodes = [];
    render(
      <Transition in appear timeout={0} onEnter={(node) => nodes.push(node)}>
        {(status) => <div id="fn" ref={ref} data-status={status} />}
      </Transition>,
    );
    flush();
    expect(ref.current.id).toBe('fn');
    expect(nodes[0]).toBe(ref.current);
  });

  (isReact19 ? it : it.skip)(
    'keeps React 19 ref cleanup functions working',
    () => {
      const events = [];
      const ref = (node) => {
        events.push(`attach:${node.id}`);
        return () => events.push('cleanup');
      };
      const nodes = [];
      const { setProps } = render(
        <CSSTransition
          in
          appear
          unmountOnExit
          classNames="fade"
          timeout={10}
          onExit={(node) => nodes.push(node)}
        >
          <div id="cleanup" ref={ref} />
        </CSSTransition>,
      );
      flush();
      setProps({ in: false });
      flush();
      expect(events).toEqual(['attach:cleanup', 'cleanup']);
      // The transition still had the node while exiting.
      expect(nodes[0].id).toBe('cleanup');
    },
  );

  it('forwards to the ref of a forwardRef child', () => {
    const Box = React.forwardRef((props, ref) => (
      <section ref={ref} {...props} />
    ));
    const ref = React.createRef();
    render(
      <CSSTransition in appear classNames="fade" timeout={0}>
        <Box id="fwd-ref" ref={ref} />
      </CSSTransition>,
    );
    flush();
    expect(ref.current.id).toBe('fwd-ref');
    expect(ref.current.className).toBe('fade-appear-done fade-enter-done');
  });
});

describe('SwitchTransition without nodeRef', () => {
  function Switcher({ mode, value, r }) {
    return (
      <SwitchTransition mode={mode}>
        <CSSTransition
          key={value}
          classNames="fade"
          timeout={10}
          {...r.handlers}
        >
          <div id={value}>{value}</div>
        </CSSTransition>
      </SwitchTransition>
    );
  }

  it('out-in: exits the old child, then enters the new one', () => {
    const r = recorder();
    const { container, setProps } = render(
      <Switcher mode="out-in" value="a" r={r} />,
    );
    expect(r.names()).toEqual([]);

    setProps({ value: 'b' });
    expect(container.textContent).toBe('a');
    expect(container.querySelector('#a').className).toBe(
      'fade-exit fade-exit-active',
    );
    flush();
    expect(container.textContent).toBe('b');
    expect(container.querySelector('#b').className).toBe('fade-enter-done');

    expect(r.names()).toEqual([
      'onExit:a',
      'onExiting:a',
      'onExited:a',
      'onEnter:b',
      'onEntering:b',
      'onEntered:b',
    ]);
  });

  it('in-out: enters the new child, then exits the old one', () => {
    const r = recorder();
    const { container, setProps } = render(
      <Switcher mode="in-out" value="a" r={r} />,
    );

    setProps({ value: 'b' });
    expect(container.textContent).toBe('ab');
    expect(container.querySelector('#b').className).toBe(
      'fade-enter fade-enter-active',
    );
    flush();
    expect(container.textContent).toBe('b');

    expect(r.names()).toEqual([
      'onEnter:b',
      'onEntering:b',
      'onEntered:b',
      'onExit:a',
      'onExiting:a',
      'onExited:a',
    ]);
  });
});

describe('TransitionGroup without nodeRef', () => {
  function List({ items, r }) {
    return (
      <TransitionGroup component="ul">
        {items.map((item) => (
          <CSSTransition
            key={item}
            classNames="fade"
            timeout={10}
            {...r.handlers}
          >
            <li id={item}>{item}</li>
          </CSSTransition>
        ))}
      </TransitionGroup>
    );
  }

  it('enters added children and removes children after they exit', () => {
    const r = recorder();
    const { container, setProps } = render(<List items={['a']} r={r} />);
    expect(r.names()).toEqual([]);

    setProps({ items: ['a', 'b'] });
    expect(container.querySelector('#b').className).toBe(
      'fade-enter fade-enter-active',
    );
    flush();
    expect(container.querySelector('#b').className).toBe('fade-enter-done');

    setProps({ items: ['b'] });
    expect(container.querySelector('#a').className).toBe(
      'fade-exit fade-exit-active',
    );
    flush();
    expect(container.querySelector('#a')).toBeNull();
    expect(container.textContent).toBe('b');

    expect(r.names()).toEqual([
      'onEnter:b',
      'onEntering:b',
      'onEntered:b',
      'onExit:a',
      'onExiting:a',
      'onExited:a',
    ]);
  });

  it('appears initial children when `appear` is set', () => {
    const r = recorder();
    render(
      <TransitionGroup appear>
        <CSSTransition key="x" classNames="fade" timeout={10} {...r.handlers}>
          <div id="x" />
        </CSSTransition>
      </TransitionGroup>,
    );
    flush();
    expect(
      r.log.map(({ name, id, className }) => [name, id, className]),
    ).toEqual([
      ['onEnter', 'x', 'fade-appear'],
      ['onEntering', 'x', 'fade-appear fade-appear-active'],
      ['onEntered', 'x', 'fade-appear-done fade-enter-done'],
    ]);
  });
});

describe('ReplaceTransition without nodeRef', () => {
  it('swaps the two children and passes nodes to the callbacks', () => {
    const first = recorder();
    const second = recorder();
    const own = recorder();
    const { container, setProps } = render(
      <ReplaceTransition in {...own.handlers}>
        <CSSTransition classNames="fade" timeout={10} {...first.handlers}>
          <div id="first">first</div>
        </CSSTransition>
        <CSSTransition classNames="fade" timeout={10} {...second.handlers}>
          <div id="second">second</div>
        </CSSTransition>
      </ReplaceTransition>,
    );
    expect(container.textContent).toBe('first');

    setProps({ in: false });
    // Both are mounted while the swap runs.
    expect(container.querySelector('#first')).not.toBeNull();
    expect(container.querySelector('#second')).not.toBeNull();
    flush();
    expect(container.textContent).toBe('second');
    expect(container.querySelector('#second').className).toBe(
      'fade-enter-done',
    );

    // The second child's enter is reported through its onExit* props (same
    // as 4.4.5), and it gets its own node.
    expect(second.names()).toEqual([
      'onExit:second',
      'onExiting:second',
      'onExited:second',
    ]);

    // ReplaceTransition maps the second child's enter to onExit/onExiting/onExited.
    const wrapper = container.firstChild;
    if (isReact19) {
      expect(own.names()).toEqual([
        'onExit:second',
        'onExiting:second',
        'onExited:second',
      ]);
    } else {
      // Same as 4.4.5: findDOMNode(ReplaceTransition), the wrapper <div>.
      expect(own.log.map((e) => e.name)).toEqual([
        'onExit',
        'onExiting',
        'onExited',
      ]);
      expect(wrapper.tagName).toBe('DIV');
      own.log.forEach((e) => expect(e.id).toBe(''));
      allowFindDOMNodeDeprecation();
    }
  });
});

describe('children that do not forward ref', () => {
  // On React 19 `ref` arrives in props, so a component that spreads its props
  // onto a DOM element forwards it. These ones don't.
  function NoRef() {
    return <div id="no-ref" />;
  }

  class ClassChild extends React.Component {
    render() {
      return <div id="class-child" />;
    }
  }

  it('function component: warns on React 19, keeps working on React 18', () => {
    const r = recorder();
    render(
      <CSSTransition in appear classNames="fade" timeout={10} {...r.handlers}>
        <NoRef />
      </CSSTransition>,
    );
    flush();

    if (isReact19) {
      const warnings = takeConsoleCalls('warn');
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toMatch(
        /<Transition> could not find the DOM node of its child <NoRef>/,
      );
      expect(warnings[0]).toMatch(/nodeRef/);
      // No crash: the transition completes with a null node.
      expect(r.names()).toEqual(['onEnter', 'onEntering', 'onEntered']);
      r.log.forEach((e) => expect(e.id).toBeNull());
    } else {
      // React 18 still has findDOMNode, used exactly as in 4.4.5.
      allowFindDOMNodeDeprecation();
      expect(r.names()).toEqual([
        'onEnter:no-ref',
        'onEntering:no-ref',
        'onEntered:no-ref',
      ]);
    }
  });

  it('warns only once per child type', () => {
    function NoRefTwice() {
      return <div />;
    }
    render(
      <TransitionGroup appear>
        <Transition key="1" timeout={0}>
          <NoRefTwice />
        </Transition>
        <Transition key="2" timeout={0}>
          <NoRefTwice />
        </Transition>
      </TransitionGroup>,
    );
    flush();
    expect(takeConsoleCalls('warn')).toHaveLength(isReact19 ? 1 : 0);
    allowFindDOMNodeDeprecation();
  });

  it('class component: warns on React 19, keeps working on React 18', () => {
    const r = recorder();
    render(
      <Transition in appear timeout={0} {...r.handlers}>
        <ClassChild />
      </Transition>,
    );
    flush();

    if (isReact19) {
      const warnings = takeConsoleCalls('warn');
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toMatch(/<ClassChild>.*instance of ClassChild/);
      expect(r.names()).toEqual(['onEnter', 'onEntering', 'onEntered']);
    } else {
      allowFindDOMNodeDeprecation();
      expect(r.names()).toEqual([
        'onEnter:class-child',
        'onEntering:class-child',
        'onEntered:class-child',
      ]);
    }
  });

  it('Fragment child: no React error about refs on Fragment', () => {
    const r = recorder();
    render(
      <Transition in appear timeout={0} {...r.handlers}>
        <React.Fragment>
          <div id="frag" />
        </React.Fragment>
      </Transition>,
    );
    flush();

    if (isReact19) {
      expect(takeConsoleCalls('warn')[0]).toMatch(
        /could not find the DOM node/,
      );
    } else {
      allowFindDOMNodeDeprecation();
      expect(r.names()[0]).toBe('onEnter:frag');
    }
  });

  it('nodeRef still works for such children', () => {
    const NodeRefChild = ({ innerRef }) => <div id="inner" ref={innerRef} />;
    const nodeRef = React.createRef();
    const appearing = [];
    render(
      <CSSTransition
        nodeRef={nodeRef}
        in
        appear
        classNames="fade"
        timeout={0}
        onEntered={(isAppearing) => appearing.push(isAppearing)}
      >
        <NodeRefChild innerRef={nodeRef} />
      </CSSTransition>,
    );
    flush();
    expect(appearing).toEqual([true]);
    expect(nodeRef.current.className).toBe('fade-appear-done fade-enter-done');
  });
});
