// Writes CSSTransition/package.json and friends so `react-transition-group/CSSTransition`
// keeps resolving in tools that ignore the `exports` field (Jest < 28,
// TypeScript with moduleResolution "node"), exactly like the 4.4.5 tarball.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const subpaths = [
  'CSSTransition',
  'ReplaceTransition',
  'SwitchTransition',
  'Transition',
  'TransitionGroup',
  'TransitionGroupContext',
  'config',
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of subpaths) {
    const dir = new URL(`../${name}/`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    const pkg = {
      name: `react-transition-group-next/${name}`,
      private: true,
      main: `../cjs/${name}.js`,
      module: `../esm/${name}.js`,
      types: `../types/${name}.d.ts`,
    };
    writeFileSync(
      new URL('package.json', dir),
      JSON.stringify(pkg, null, 2) + '\n',
    );
  }
}
