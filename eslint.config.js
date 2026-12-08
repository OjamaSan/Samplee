// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  // Règles React Compiler arrivées avec le SDK 58 : elles signalent des
  // usages courants d'Animated (valeurs dans des refs lues au rendu) qui
  // fonctionnent très bien. Avertissements seulement, à revoir au cas par cas.
  {
    rules: {
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
]);
