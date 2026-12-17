// Runs the suite against the built CommonJS output in cjs/ instead of src/,
// on React 19, or on React 18 through jest.build.react18.config.js. Run `npm run build` first.
const fs = require('fs');
const path = require('path');

if (!fs.existsSync(path.join(__dirname, 'cjs/index.js'))) {
  throw new Error('No build found. Run `npm run build` first.');
}

const react18 = process.env.RTG_REACT === '18';
const base = react18
  ? require('./jest.react18.config')
  : require('./jest.config');

module.exports = {
  ...base,
  displayName: `cjs build, react@${react18 ? 18 : 19}`,
  moduleNameMapper: {
    ...base.moduleNameMapper,
    '^\\.\\./src/(.*)$': '<rootDir>/cjs/$1',
  },
};
