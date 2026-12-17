import React from 'react';
import ReactDOM from 'react-dom';

// React 19 turned `ref` into a regular prop and removed
// `ReactDOM.findDOMNode`. Everything that differs between the two worlds is
// kept in this file.
const reactMajor = parseInt(React.version, 10);

export const refIsProp = reactMajor >= 19;

// Only present on React <= 18.
export const findDOMNode =
  ReactDOM && typeof ReactDOM.findDOMNode === 'function'
    ? ReactDOM.findDOMNode
    : null;

export function isDOMNode(value) {
  return (
    value != null &&
    typeof value === 'object' &&
    typeof value.nodeType === 'number'
  );
}

export function getElementRef(element) {
  // Reading `element.ref` on React 19 logs a deprecation warning, and
  // `element.props.ref` is always undefined before React 19.
  return refIsProp ? element.props.ref : element.ref;
}

/**
 * Whether we can attach our own ref to `element` to find its DOM node.
 *
 * On React 19 every element type except the built-in symbols (Fragment,
 * Suspense, ...) accepts `ref`. Whether it ends up on a DOM node is up to the
 * component, which we check after commit.
 *
 * On React <= 18 we only attach to host elements (`<div>`), where the ref is
 * guaranteed to be the same node `findDOMNode` would return. Everything else
 * keeps using `findDOMNode`, exactly like react-transition-group 4.4.5, so
 * there is no behavior change and no "Function components cannot be given
 * refs" warning.
 */
export function canAttachRef(element) {
  if (!React.isValidElement(element)) return false;
  const { type } = element;
  if (typeof type === 'symbol') return false;
  const ownRef = getElementRef(element);
  // String refs can't be merged (and don't exist in React 19).
  if (typeof ownRef === 'string') return false;
  return refIsProp ? true : typeof type === 'string';
}

function setRef(ref, value) {
  if (typeof ref === 'function') return ref(value);
  if (ref != null) ref.current = value;
  return undefined;
}

/**
 * Returns a callback ref that stores the node on `target.childNode` and
 * forwards it to the child's own ref (object or callback), including React 19
 * ref cleanup functions.
 */
export function createMergedRef(target, ownRef) {
  return (value) => {
    target.childNode = value;
    const cleanup = setRef(ownRef, value);
    if (typeof cleanup === 'function') {
      // React 19 calls the returned cleanup instead of calling the ref with
      // `null`, so we have to clear our own copy here as well.
      return () => {
        if (target.childNode === value) target.childNode = null;
        cleanup();
      };
    }
    return undefined;
  };
}

function getTypeName(type) {
  if (typeof type === 'string') return type;
  if (type == null) return 'Unknown';
  if (type.displayName) return type.displayName;
  if (type.name) return type.name;
  // forwardRef / memo
  if (type.render) return getTypeName(type.render);
  if (type.type) return getTypeName(type.type);
  return 'Unknown';
}

const warned = new Set();

export function warnMissingNode(componentName, childType, value) {
  if (process.env.NODE_ENV === 'production') return;
  const childName = getTypeName(childType);
  const key = `${componentName}:${childName}`;
  if (warned.has(key)) return;
  warned.add(key);

  const reason =
    value != null
      ? `its ref resolved to ${
          typeof value === 'object' && value.constructor
            ? `an instance of ${value.constructor.name || 'a class'}`
            : `a ${typeof value}`
        } instead of a DOM element (class components can't be resolved without ReactDOM.findDOMNode, which React 19 removed)`
      : `its ref was never attached to a DOM element (the component rendered nothing, or it does not pass its \`ref\` prop down)`;

  // eslint-disable-next-line no-console
  console.warn(
    `react-transition-group-next: <${componentName}> could not find the DOM node of its child <${childName}>: ${reason}. ` +
      'The transition still runs, but callbacks receive `null` instead of the node and CSSTransition cannot add class names. ' +
      'Fix it by rendering a DOM element as the child, by passing the `ref` prop through to a DOM element ' +
      '(`function Child({ ref, ...props }) { return <div ref={ref} {...props} /> }`, or React.forwardRef before React 19), ' +
      'or by passing a `nodeRef` to the transition. ' +
      'See https://github.com/Spidergy07/react-transition-group-next#children-that-do-not-forward-ref',
  );
}
