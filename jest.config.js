// React 19 (the versions in the root devDependencies).
module.exports = {
  testEnvironment: 'jsdom',
  testRegex: '-test\\.js$',
  roots: ['<rootDir>/test'],
  setupFiles: ['<rootDir>/test/setup.js'],
  setupFilesAfterEnv: ['<rootDir>/test/setupAfterEnv.js'],
  globals: { __REACT_MAJOR__: 19 },
};
