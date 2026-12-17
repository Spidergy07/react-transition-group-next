// Same suite on React 18.3. The React 18 copies live in test/react18 so they
// don't fight the React 19 devDependencies over peer ranges; run
// `npm run setup:react18` once to install them.
const fs = require('fs');
const path = require('path');
const base = require('./jest.config');

const dir = path.join(__dirname, 'test/react18/node_modules');
if (!fs.existsSync(path.join(dir, 'react-dom'))) {
  throw new Error('React 18 is not installed. Run `npm run setup:react18`.');
}

module.exports = {
  ...base,
  displayName: 'react@18',
  globals: { __REACT_MAJOR__: 18 },
  // moduleNameMapper also applies inside node_modules, so react-dom and
  // @testing-library/react get the React 18 copies too.
  moduleNameMapper: {
    '^react$': `${dir}/react`,
    '^react/(.*)$': `${dir}/react/$1`,
    '^react-dom$': `${dir}/react-dom`,
    '^react-dom/(.*)$': `${dir}/react-dom/$1`,
    '^scheduler$': `${dir}/scheduler`,
    '^scheduler/(.*)$': `${dir}/scheduler/$1`,
  },
};
