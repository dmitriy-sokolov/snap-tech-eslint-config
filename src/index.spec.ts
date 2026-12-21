import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

import { ESLint } from 'eslint';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createAngularConfig, createJsConfig, createTsConfig } from './index';

describe('@snap-tech/eslint-config', () => {
  let tmpDir = '';

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'snap-tech-eslint-'));
    fs.writeFileSync(
      path.join(tmpDir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          strict: true,
          experimentalDecorators: true,
        },
        include: ['**/*.ts'],
      })
    );
  });

  afterAll(() => {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('createTsConfig flags strict TS, stylistic, and @snap-tech rules', async () => {
    const filePath = path.join(tmpDir, 'bad.ts');
    fs.writeFileSync(
      filePath,
      `import { unused } from 'node:path';
function bad(x: number) {
  if (x > 0) return 1;
  return "zero";
}
`
    );

    const eslint = new ESLint({
      cwd: tmpDir,
      overrideConfigFile: true,
      overrideConfig: createTsConfig({
        tsconfigRootDir: tmpDir,
        project: ['./tsconfig.json'],
      }),
    });

    const [result] = await eslint.lintFiles([filePath]);
    const ruleIds = result.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain('unused-imports/no-unused-imports');
    expect(ruleIds).toContain('@snap-tech/prefer-arrow-function');
    expect(ruleIds).toContain('@snap-tech/single-return');
    expect(ruleIds).toContain('@stylistic/quotes');
  });

  it('createTsConfig passes clean TypeScript code without errors', async () => {
    const filePath = path.join(tmpDir, 'clean.ts');
    fs.writeFileSync(filePath, 'export const add = (a: number, b: number): number => a + b;\n');

    const eslint = new ESLint({
      cwd: tmpDir,
      overrideConfigFile: true,
      overrideConfig: createTsConfig({
        tsconfigRootDir: tmpDir,
        project: ['./tsconfig.json'],
      }),
    });

    const [result] = await eslint.lintFiles([filePath]);

    expect(result.errorCount).toBe(0);
    expect(result.warningCount).toBe(0);
  });

  it('createAngularConfig enforces selectors and template rules', async () => {
    const tsFile = path.join(tmpDir, 'bad-box.component.ts');
    const htmlFile = path.join(tmpDir, 'bad-box.component.html');

    fs.writeFileSync(
      tsFile,
      `declare const Component: (meta: { selector: string; template: string }) => ClassDecorator;

@Component({ selector: 'bad-box', template: '' })
export class BadBoxComponent {}
`
    );
    fs.writeFileSync(
      htmlFile,
      `@if (show) {
  <div style="color: red" ([ngModel])="value"></div>
}
`
    );

    const eslint = new ESLint({
      cwd: tmpDir,
      overrideConfigFile: true,
      overrideConfig: createAngularConfig({
        tsconfigRootDir: tmpDir,
        project: ['./tsconfig.json'],
        prefix: 'st',
        pipePrefixes: ['st'],
      }),
    });

    const [tsResult, htmlResult] = await eslint.lintFiles([tsFile, htmlFile]);
    const tsRules = tsResult.messages.map((message) => message.ruleId);
    const htmlRules = htmlResult.messages.map((message) => message.ruleId);

    expect(tsRules).toContain('@angular-eslint/component-selector');
    expect(htmlRules).toContain('@angular-eslint/template/no-inline-styles');
    expect(htmlRules).toContain('@angular-eslint/template/banana-in-box');
  });

  it('createJsConfig lints JavaScript files', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [createJsConfig()],
    });

    const [result] = await eslint.lintText('const x = "double"\n', { filePath: 'index.js' });
    const ruleIds = result.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain('@stylistic/quotes');
    expect(ruleIds).toContain('@stylistic/semi');
  });

  it('compiled dist/index.js loads cleanly via both CJS and ESM', async () => {
    const distEntry = path.resolve(process.cwd(), 'dist/index.js');
    const cjsRequire = createRequire(__filename);
    const cjsExports = cjsRequire(distEntry) as Record<string, unknown>;
    const esmExports = (await import(distEntry)) as Record<string, unknown>;

    expect(typeof cjsExports['createTsConfig']).toBe('function');
    expect(typeof cjsExports['createAngularConfig']).toBe('function');
    expect(typeof esmExports['createTsConfig']).toBe('function');
    expect(typeof esmExports['createAngularConfig']).toBe('function');
  });
});
