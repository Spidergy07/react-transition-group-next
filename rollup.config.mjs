import { babel } from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';

const input = './src/index.js';
const name = 'ReactTransitionGroup';
const globals = {
  react: 'React',
  'react-dom': 'ReactDOM',
};

const plugins = (env) => [
  nodeResolve(),
  babel({
    babelHelpers: 'bundled',
    exclude: /node_modules/,
    envName: 'esm',
  }),
  commonjs({ include: /node_modules/ }),
  replace({
    preventAssignment: true,
    values: { 'process.env.NODE_ENV': JSON.stringify(env) },
  }),
];

export default [
  {
    input,
    output: {
      file: './dist/react-transition-group.js',
      format: 'umd',
      name,
      globals,
    },
    external: Object.keys(globals),
    plugins: plugins('development'),
  },
  {
    input,
    output: {
      file: './dist/react-transition-group.min.js',
      format: 'umd',
      name,
      globals,
    },
    external: Object.keys(globals),
    plugins: [...plugins('production'), terser()],
  },
];
