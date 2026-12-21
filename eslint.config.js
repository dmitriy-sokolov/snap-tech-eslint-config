const { createTsConfig } = require('./dist/index.js');

module.exports = [
  ...createTsConfig({
    tsconfigRootDir: __dirname,
    project: ['./tsconfig.json'],
  }),
];
