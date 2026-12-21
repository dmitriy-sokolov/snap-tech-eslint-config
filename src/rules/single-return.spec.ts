import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, it } from 'vitest';

import { singleReturnRule } from './single-return';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
  },
});

ruleTester.run('@snap-tech/single-return', singleReturnRule, {
  valid: [
    'const fn = (a: number): number => a + 1;',
    'const fn = (a: number): number => { const res = a + 1; return res; };',
    'const fn = (): void => { console.info("ok"); };',
    `const outer = (x: number): number => {
      const inner = (y: number): number => {
        return y * 2;
      };
      return inner(x);
    };`,
  ],
  invalid: [
    {
      code: `const fn = (x: number): number => {
        if (x > 0) {
          return 1;
        }
        return 0;
      };`,
      errors: [{ messageId: 'multipleReturns' }],
    },
    {
      code: `const fn = (x: number): number | undefined => {
        if (x > 0) {
          return 1;
        }
        const unused = x;
      };`,
      errors: [{ messageId: 'returnNotAtEnd' }],
    },
  ],
});
