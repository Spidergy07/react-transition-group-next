// Loads the UMD bundles the way a <script> tag would (globals) and checks the
// exports. React 19 has no UMD builds, so React and ReactDOM come from npm.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

for (const file of [
  'react-transition-group.js',
  'react-transition-group.min.js',
]) {
  const code = fs.readFileSync(
    path.join(__dirname, '../../dist', file),
    'utf8',
  );
  const sandbox = {
    React: require('react'),
    ReactDOM: require('react-dom'),
    console,
  };
  sandbox.self = sandbox;
  vm.runInNewContext(code, sandbox, { filename: file });
  const RTG = sandbox.ReactTransitionGroup;
  for (const name of [
    'CSSTransition',
    'ReplaceTransition',
    'SwitchTransition',
    'Transition',
    'TransitionGroup',
  ]) {
    assert.strictEqual(typeof RTG[name], 'function', `${file}: ${name}`);
  }
  assert.strictEqual(RTG.config.disabled, false);
  console.log(`ok ${file}`);
}
