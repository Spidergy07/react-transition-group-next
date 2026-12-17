# react-transition-group-next

This is a maintained fork of [reactjs/react-transition-group](https://github.com/reactjs/react-transition-group) 4.4.5 that works on React 19. The upstream repository has had no commits since 3 December 2022, and on React 19 its `Transition` and `CSSTransition` crash when you don't pass `nodeRef`, because React 19 removed `ReactDOM.findDOMNode` ([reactjs/react-transition-group#918](https://github.com/reactjs/react-transition-group/issues/918)).

All of the library's design and almost all of its code come from the react-transition-group authors (React Community). This fork changes how the DOM node is found, bundles TypeScript types, and keeps everything else as it was. It is not affiliated with the React team or the upstream maintainers.

- Works on React 19 without `nodeRef`. The node comes from a ref attached to the child, and the child's own `ref` (object or callback) still receives it.
- `nodeRef` works exactly as before.
- Same API, same import paths (`react-transition-group/CSSTransition` and friends), same CommonJS, ES module and UMD builds, plus an `exports` map.
- TypeScript types are included, so `@types/react-transition-group` is no longer needed.
- Peer range: React `^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0`. The test suite runs on React 18.3 and 19.3.

## Migrating from react-transition-group

### 1. Alias the package (recommended)

```sh
npm i react-transition-group@npm:react-transition-group-next
```

Your `package.json` ends up with `"react-transition-group": "npm:react-transition-group-next@^4.5.0"`, and every `import ... from 'react-transition-group'` in your code now loads this fork. Nothing else changes.

pnpm and Yarn use the same syntax:

```sh
pnpm add react-transition-group@npm:react-transition-group-next
yarn add react-transition-group@npm:react-transition-group-next
```

Then remove the old types if you had them:

```sh
npm rm @types/react-transition-group
```

### 2. Override it for your dependencies

UI libraries that depend on `react-transition-group` keep getting the old version unless you override it. With npm (8.3 or later):

```json
{
  "overrides": {
    "react-transition-group": "npm:react-transition-group-next@^4.5.0"
  }
}
```

pnpm:

```json
{
  "pnpm": {
    "overrides": {
      "react-transition-group": "npm:react-transition-group-next@^4.5.0"
    }
  }
}
```

Yarn:

```json
{
  "resolutions": {
    "react-transition-group": "npm:react-transition-group-next@^4.5.0"
  }
}
```

If you also did step 1, npm wants the override to match your direct dependency, so point it there instead:

```json
{
  "overrides": {
    "react-transition-group": "$react-transition-group"
  }
}
```

Run a fresh install afterwards and check that every copy is the fork:

```sh
$ npm ls react-transition-group
├─┬ react-bootstrap@2.10.10
│ └── react-transition-group@npm:react-transition-group-next@4.5.0 deduped
└── react-transition-group@npm:react-transition-group-next@4.5.0
```

### 3. Import it directly

```sh
npm i react-transition-group-next
```

```js
import { CSSTransition, TransitionGroup } from 'react-transition-group-next';
import Transition from 'react-transition-group-next/Transition';
```

Use this when you want both packages side by side. Note that a `TransitionGroup` from one package does not talk to a `Transition` from the other, because each has its own context.

## Usage

The API is unchanged, so the [upstream documentation](https://reactcommunity.org/react-transition-group/) applies. On React 19 you can now drop `nodeRef`:

```jsx
import { useState } from 'react';
import { CSSTransition } from 'react-transition-group';

function Alert() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow((s) => !s)}>Toggle</button>
      <CSSTransition in={show} timeout={200} classNames="alert" unmountOnExit>
        <div className="alert">Saved</div>
      </CSSTransition>
    </>
  );
}
```

## How the node is found

| Child of the transition | React 19 | React 16.8 to 18 |
| --- | --- | --- |
| DOM element (`<div>`) or a function child returning one | ref on the child | ref on the child |
| Component that passes `ref` to a DOM element (React 19 `ref` prop, `forwardRef`) | ref on the child | `findDOMNode`, as in 4.4.5 |
| Class component, component that drops `ref`, Fragment | not possible: dev warning, callbacks get `null` | `findDOMNode`, as in 4.4.5 |
| Any child with `nodeRef` | `nodeRef` | `nodeRef` |

On React 18 and earlier nothing changes for components: they keep using `findDOMNode`, so the node and the timing are the same as in 4.4.5. React 18.3 prints its own `findDOMNode is deprecated` warning in that case, as it does with 4.4.5. DOM element children no longer call `findDOMNode` at all, so they stop triggering the StrictMode warning.

When the transition attaches its ref, it clones the child with a merged ref: your object ref gets `.current` set, your callback ref is called with the node (and with `null` on unmount, or its React 19 cleanup function runs). The merged ref stays the same between renders, so your callback ref is not called again on every render.

## Children that do not forward ref

React 19 has no `findDOMNode`, so if the child is a component that never attaches `ref` to a DOM element, the transition has no way to find the node. It does not crash: the transition runs through its states, callbacks receive `null`, and `CSSTransition` can't add class names. In development you get one `console.warn` per child component:

```
react-transition-group-next: <Transition> could not find the DOM node of its child <Card>: ...
```

Fix it in one of these ways:

```jsx
// React 19: pass the ref prop through
function Card({ ref, ...props }) {
  return <div ref={ref} {...props} />;
}

// Any version: forwardRef
const Card = React.forwardRef((props, ref) => <div ref={ref} {...props} />);

// Or keep the component as it is and pass nodeRef
const nodeRef = useRef(null);
<CSSTransition nodeRef={nodeRef} in={show} timeout={200} classNames="fade">
  <Card innerRef={nodeRef} />
</CSSTransition>;
```

A component that renders `null` triggers the same warning on React 19, since the transition can't tell it apart from one that drops its ref.

## TypeScript

Types are bundled and resolved through `types` and the `exports` map, including the subpaths (`react-transition-group/Transition`, `/CSSTransition`, `/TransitionGroup`, `/SwitchTransition`, `/ReplaceTransition`, `/TransitionGroupContext`, `/config`). They are a port of [`@types/react-transition-group`](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react-transition-group) 4.4.12 (MIT, by Karol Janyst, Epskampie, Masafumi Koba and Ben Grynhaus) with these changes:

- `nodeRef` is documented as optional on React 19, and the child's ref behavior is described.
- Added `ReplaceTransition` and `TransitionGroupContext` declarations, and type exports (`TransitionProps`, `CSSTransitionProps`, `TransitionStatus`, ...) from the root.
- Checked against `@types/react` 18.3 and 19.3 with `strict`.

Callback parameters are still typed as `HTMLElement` when no `nodeRef` is given, as before. At runtime the node can be `null` in the case described in the previous section.

## Known limitations

- On React 19, class component children and components that don't pass `ref` down need `nodeRef` (see above). This can't be fixed without `findDOMNode`.
- On React 19, components that forward `ref` to an inner element (for example an `<input>` inside a wrapper) animate that inner element. On React 18 the same component still animates its outermost element through `findDOMNode`.
- `ReplaceTransition`'s own `onEnter`/`onExit`/... callbacks receive the first DOM node it renders on React 18 and earlier (the `TransitionGroup` wrapper, unchanged from 4.4.5), but the transitioning child's node on React 19.
- React 16.8 and 17 are in the peer range because the code only uses APIs they have, but CI runs React 18.3 and 19.3 only.
- Native Node ESM: import from the package root (`import { Transition } from 'react-transition-group-next'`). Default imports from subpaths such as `react-transition-group/Transition` follow CommonJS interop in Node's ESM loader, as they did in 4.4.5. Bundlers use the ES module build through the `module` condition and are not affected.
- Prop types are still declared for React 18 and earlier. React 19 ignores `propTypes`.

## Why the peer range stops at React 19

`^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0` is the same as `>=16.8.0 <20`. The lower bound matches the upstream code's needs (`static contextType` is 16.6+) rounded up to the hooks release that nearly every app is on, and the upper bound stops before React 20 because this fork exists precisely because a React major removed an API the library depended on. A new major gets a release here after the suite passes on it.

## Development

```sh
npm ci
npm run lint          # prettier --check
npm test              # React 19 suite, then the same suite on React 18.3
npm run build         # cjs/, esm/, dist/ (UMD) and the subpath folders
npm run test:build    # the suite against the built cjs/ on React 19 and 18, plus a UMD load check
npm run test:types    # tsc against @types/react 19 and 18
npm pack --dry-run
```

React 18 lives in `test/react18` with its own lockfile, so it doesn't fight the React 19 dev dependencies over peer ranges. `npm run setup:react18` installs it; `npm test` does that for you. Every test fails if it logs to `console.error` or `console.warn` without asserting on it.

The upstream test suite is kept in `test/` and runs on Jest 30 with jsdom and Testing Library. Changes to it: `ReactDOM.unmountComponentAtNode` and the `findDOMNode` spies are gone (React 19 removed both), three tests that raced real 10 ms timers now use fake timers, and the test for a child that renders `null` expects the React 19 warning. The new tests are in `test/WithoutNodeRef-test.js`.

## License

BSD-3-Clause, same as upstream. See [LICENSE](LICENSE). The bundled TypeScript declarations are derived from DefinitelyTyped under the MIT license, see [LICENSE-DefinitelyTyped](LICENSE-DefinitelyTyped).
