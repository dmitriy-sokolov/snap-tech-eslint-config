import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, it } from 'vitest';

import { preferArrowFunctionRule } from './prefer-arrow-function';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
  },
});

ruleTester.run('@snap-tech/prefer-arrow-function', preferArrowFunctionRule, {
  valid: [
    'const sum = (a: number, b: number): number => a + b;',
    'class Foo { public bar(): number { return 1; } }',
    'const obj = { bar(): number { return 1; } };',
    'function* gen(): Generator<number> { yield 1; }',
  ],
  invalid: [
    {
      code: 'function sum(a: number, b: number): number { return a + b; }',
      output: 'const sum = (a: number, b: number): number => { return a + b; }',
      errors: [{ messageId: 'preferArrow' }],
    },
    {
      code: 'export async function load<T>(id: string): Promise<T> { return fetch(id) as Promise<T>; }',
      output: 'export const load = async <T>(id: string): Promise<T> => { return fetch(id) as Promise<T>; }',
      errors: [{ messageId: 'preferArrow' }],
    },
    {
      code: 'const fn = function (x: number): number { return x; };',
      output: 'const fn = (x: number): number => { return x; };',
      errors: [{ messageId: 'preferArrow' }],
    },
    {
      code: 'export default function foo(): number { return 1; }',
      output: null,
      errors: [{ messageId: 'preferArrow' }],
    },
  ],
});
