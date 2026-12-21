import stylisticPlugin from '@stylistic/eslint-plugin';
import type { Linter } from 'eslint';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import tseslint from 'typescript-eslint';

import { snapTechPlugin } from '../plugin';
import { commonRules, createJsConfig, stylisticRules } from './javascript';

export const defaultIgnores: Linter.Config = {
  name: 'snap-tech/ignores',
  ignores: ['**/node_modules/**', '**/dist/**', '**/out-tsc/**', '**/.angular/**', '**/coverage/**'],
};

export interface TsConfigOptions {
  /** Root directory for resolving tsconfig paths. Defaults to process.cwd(). */
  tsconfigRootDir?: string;
  /** Explicit tsconfig files (e.g. ['tsconfig.lib.json', 'tsconfig.spec.json']). Uses projectService when omitted. */
  project?: string | string[] | boolean;
  /** TypeScript ESLint projectService option (ignored when `project` is provided). */
  projectService?: boolean | Record<string, unknown>;
  /** Glob patterns for TypeScript files. */
  files?: string[];
  /** Extra ignored glob patterns. */
  ignores?: string[];
  /** Include strict JavaScript preset for *.js/*.cjs/*.mjs files. Defaults to false. */
  includeJs?: boolean;
  /** Override or extend TypeScript rules. */
  rules?: Linter.RulesRecord;
}

export const typescriptRules: Linter.RulesRecord = {
  ...commonRules,
  'func-style': 'off',
  'max-params': 'off',
  'no-array-constructor': 'off',
  'no-shadow': 'off',
  'no-unused-vars': 'off',
  'no-useless-constructor': 'off',
  'prefer-arrow-callback': 'off',

  ...stylisticRules,

  'simple-import-sort/imports': [
    'error',
    {
      groups: [
        ['^\\u0000'],
        ['^node:'],
        ['^@?\\w'],
        ['^\\.'],
      ],
    },
  ],
  'simple-import-sort/exports': 'error',
  'unused-imports/no-unused-imports': 'error',
  'unused-imports/no-unused-vars': [
    'warn',
    {
      vars: 'all',
      varsIgnorePattern: '^_',
      args: 'after-used',
      argsIgnorePattern: '^_',
      caughtErrorsIgnorePattern: '^_',
    },
  ],

  '@typescript-eslint/adjacent-overload-signatures': 'error',
  '@typescript-eslint/array-type': ['error', { default: 'array-simple', readonly: 'array' }],
  '@typescript-eslint/ban-ts-comment': 'error',
  '@typescript-eslint/consistent-indexed-object-style': 'error',
  '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
  '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
  '@typescript-eslint/explicit-member-accessibility': [
    'error',
    {
      accessibility: 'explicit',
      overrides: {
        constructors: 'no-public',
      },
    },
  ],
  '@typescript-eslint/no-array-constructor': 'error',
  '@typescript-eslint/no-array-delete': 'error',
  '@typescript-eslint/no-empty-object-type': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-import-type-side-effects': 'warn',
  '@typescript-eslint/no-non-null-asserted-nullish-coalescing': 'error',
  '@typescript-eslint/no-shadow': 'error',
  '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'error',
  '@typescript-eslint/no-unnecessary-template-expression': 'error',
  '@typescript-eslint/no-unnecessary-type-assertion': 'error',
  '@typescript-eslint/no-unsafe-function-type': 'error',
  '@typescript-eslint/no-useless-constructor': 'error',
  '@typescript-eslint/no-wrapper-object-types': 'error',
  '@typescript-eslint/only-throw-error': 'error',
  '@typescript-eslint/prefer-includes': 'error',
  '@typescript-eslint/prefer-optional-chain': 'warn',
  '@typescript-eslint/prefer-readonly': 'warn',
  '@typescript-eslint/prefer-reduce-type-parameter': 'warn',
  '@typescript-eslint/prefer-string-starts-ends-with': 'error',
  '@typescript-eslint/unified-signatures': 'warn',

  '@snap-tech/single-return': 'error',
  '@snap-tech/prefer-arrow-function': 'error',
};

export const createTsConfig = (options: TsConfigOptions = {}): Linter.Config[] => {
  const parserOptions: Record<string, unknown> = {
    tsconfigRootDir: options.tsconfigRootDir ?? process.cwd(),
  };

  if (options.project === undefined) {
    parserOptions['projectService'] = options.projectService ?? true;
  } else {
    parserOptions['project'] = options.project;
  }

  const configs: Linter.Config[] = [defaultIgnores];

  if (options.ignores?.length) {
    configs.push({
      name: 'snap-tech/custom-ignores',
      ignores: options.ignores,
    });
  }

  if (options.includeJs) {
    configs.push(createJsConfig());
  }

  configs.push({
    name: 'snap-tech/typescript',
    files: options.files ?? ['**/*.ts', '**/*.cts', '**/*.mts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions,
    },
    plugins: {
      '@stylistic': stylisticPlugin,
      '@typescript-eslint': tseslint.plugin as unknown as Record<string, unknown>,
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
      '@snap-tech': snapTechPlugin,
    },
    rules: {
      ...typescriptRules,
      ...options.rules,
    },
  });

  return configs;
};
