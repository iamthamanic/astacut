/**
 * Minimal shared ESLint config so package `lint` scripts can run in CI.
 * Packages previously had no config, which made ESLint 8 ignore all files
 * and exit with "No files matching the pattern".
 */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  env: {
    es2022: true,
    node: true,
    browser: true,
  },
  ignorePatterns: [
    '**/dist/**',
    '**/node_modules/**',
    '**/.output/**',
    '**/.wxt/**',
    '**/.expo/**',
    '**/.turbo/**',
    '**/coverage/**',
  ],
  rules: {},
};
