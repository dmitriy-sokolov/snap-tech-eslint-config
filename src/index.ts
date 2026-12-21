export {
  type AngularConfigOptions,
  angularTemplateRules,
  createAngularConfig,
} from './configs/angular';
export {
  commonRules,
  createJsConfig,
  type JsConfigOptions,
  stylisticRules,
} from './configs/javascript';
export {
  createTsConfig,
  defaultIgnores,
  type TsConfigOptions,
  typescriptRules,
} from './configs/typescript';
export { snapTechPlugin } from './plugin';
export { preferArrowFunctionRule } from './rules/prefer-arrow-function';
export { singleReturnRule } from './rules/single-return';
