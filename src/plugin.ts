import type { ESLint } from 'eslint';

import { preferArrowFunctionRule } from './rules/prefer-arrow-function';
import { singleReturnRule } from './rules/single-return';

export const snapTechPlugin: ESLint.Plugin = {
  meta: {
    name: '@snap-tech/eslint-config',
  },
  rules: {
    'single-return': singleReturnRule,
    'prefer-arrow-function': preferArrowFunctionRule,
  },
};
