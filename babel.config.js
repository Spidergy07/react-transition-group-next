// `test` is used by Jest, `cjs` and `esm` by the build.
const targets = {
  chrome: '80',
  edge: '80',
  firefox: '78',
  safari: '13.1',
  ios: '13.4',
  node: '16',
};

module.exports = (api) => {
  const env = api.env();
  const modules = env === 'esm' ? false : 'commonjs';

  return {
    presets: [
      [
        '@babel/preset-env',
        {
          targets: env === 'test' ? { node: 'current' } : targets,
          modules,
          bugfixes: true,
        },
      ],
      ['@babel/preset-react', { runtime: 'classic', useSpread: true }],
    ],
    assumptions: {
      setPublicClassFields: true,
    },
    plugins: [
      env !== 'test' && [
        'babel-plugin-transform-react-remove-prop-types',
        { mode: 'wrap' },
      ],
      // Same CommonJS shape as react-transition-group 4.4.5: files with only
      // a default export set `module.exports` to it.
      modules === 'commonjs' && [
        'babel-plugin-add-module-exports',
        { addDefaultProperty: true },
      ],
    ].filter(Boolean),
  };
};
