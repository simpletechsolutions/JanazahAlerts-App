// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The app doesn't use the React Compiler, which these two rules prepare for; the tab icon is a render prop.
    rules: { 'react-hooks/purity': 'off', 'react-hooks/set-state-in-effect': 'off', 'react/display-name': 'off' },
  },
]);
