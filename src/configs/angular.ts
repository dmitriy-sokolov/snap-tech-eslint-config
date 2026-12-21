import angular from 'angular-eslint';
import type { Linter } from 'eslint';

import { createTsConfig, type TsConfigOptions } from './typescript';

export interface AngularConfigOptions extends TsConfigOptions {
  /** Selector prefix for components and directives (e.g. 'st' for libraries, [] for apps). Defaults to 'st'. */
  prefix?: string | string[];
  /** Directive selector style. Defaults to 'camelCase'. */
  directiveStyle?: 'camelCase' | 'kebab-case';
  /** Component selector style. Defaults to 'kebab-case'. */
  componentStyle?: 'camelCase' | 'kebab-case';
  /** Allowed pipe prefixes (e.g. ['st']). Disabled when omitted. */
  pipePrefixes?: string[];
  /** Glob patterns for Angular HTML templates. */
  templateFiles?: string[];
  /** Override or extend Angular template rules. */
  templateRules?: Linter.RulesRecord;
}

export const angularTemplateRules: Linter.RulesRecord = {
  '@angular-eslint/template/banana-in-box': 'error',
  '@angular-eslint/template/conditional-complexity': 'warn',
  '@angular-eslint/template/cyclomatic-complexity': 'warn',
  '@angular-eslint/template/eqeqeq': 'error',
  '@angular-eslint/template/no-any': 'warn',
  '@angular-eslint/template/no-inline-styles': 'error',
  '@angular-eslint/template/no-interpolation-in-attributes': 'error',
  '@angular-eslint/template/no-negated-async': 'error',
  '@angular-eslint/template/prefer-contextual-for-variables': 'error',
  '@angular-eslint/template/prefer-control-flow': 'warn',
  '@angular-eslint/template/use-track-by-function': 'error',
  '@angular-eslint/template/attributes-order': 'error',
  '@angular-eslint/template/prefer-static-string-properties': 'error',
};

const extractRules = (configs: Linter.Config[]): Linter.RulesRecord => {
  const result: Linter.RulesRecord = {};
  for (const cfg of configs) {
    if (cfg.rules) {
      Object.assign(result, cfg.rules);
    }
  }

  return result;
};

export const createAngularConfig = (options: AngularConfigOptions = {}): Linter.Config[] => {
  const {
    prefix = 'st',
    directiveStyle = 'camelCase',
    componentStyle = 'kebab-case',
    pipePrefixes,
    templateFiles = ['**/*.html'],
    templateRules = {},
    rules: userTsRules = {},
    ...tsOptions
  } = options;

  const angularTsRecommendedRules = extractRules(angular.configs.tsRecommended);
  const angularTemplateRecommendedRules = extractRules([
    ...angular.configs.templateRecommended,
    ...angular.configs.templateAccessibility,
  ]);

  const selectorRules: Linter.RulesRecord = {
    '@angular-eslint/directive-selector': [
      'error',
      {
        type: 'attribute',
        prefix,
        style: directiveStyle,
      },
    ],
    '@angular-eslint/component-selector': [
      'error',
      {
        type: 'element',
        prefix,
        style: componentStyle,
      },
    ],
  };

  if (pipePrefixes?.length) {
    selectorRules['@angular-eslint/pipe-prefix'] = [
      'error',
      {
        prefixes: pipePrefixes,
      },
    ];
  }

  const baseTsConfigs = createTsConfig(tsOptions);
  const tsConfig = baseTsConfigs[baseTsConfigs.length - 1];

  const angularTsConfig: Linter.Config = {
    ...tsConfig,
    name: 'snap-tech/angular-typescript',
    processor: angular.processInlineTemplates,
    plugins: {
      ...tsConfig.plugins,
      '@angular-eslint': angular.tsPlugin as unknown as Record<string, unknown>,
    },
    rules: {
      ...angularTsRecommendedRules,
      ...tsConfig.rules,
      ...selectorRules,
      ...userTsRules,
    },
  };

  const angularHtmlConfig: Linter.Config = {
    name: 'snap-tech/angular-template',
    files: templateFiles,
    languageOptions: {
      parser: angular.templateParser,
    },
    plugins: {
      '@angular-eslint/template': angular.templatePlugin as unknown as Record<string, unknown>,
    },
    rules: {
      ...angularTemplateRecommendedRules,
      ...angularTemplateRules,
      ...templateRules,
    },
  };

  return [...baseTsConfigs.slice(0, -1), angularTsConfig, angularHtmlConfig];
};
