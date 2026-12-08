// eslint-plugin-jsx-a11y ships without type declarations.
declare module 'eslint-plugin-jsx-a11y' {
  import type { ESLint, Linter } from 'eslint';

  type FlatConfig = Linter.Config & { rules: Linter.RulesRecord };

  const plugin: ESLint.Plugin & {
    flatConfigs: Record<'recommended' | 'strict', FlatConfig>;
  };
  export default plugin;
}
