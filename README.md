# @snap-tech/eslint-config

[Changelog](./CHANGELOG.md)

Строгая ESLint flat-конфигурация и кастомные правила для TypeScript и Angular-проектов экосистемы `snap-tech`.

Включает:
- **TypeScript (`createTsConfig`):** строгие правила JS/TS, `@stylistic`, `simple-import-sort`, `unused-imports`, `@snap-tech/single-return`, `@snap-tech/prefer-arrow-function`.
- **Angular (`createAngularConfig`):** всё из `createTsConfig` + `angular-eslint` для TS и шаблонов `**/*.html` (control flow `@if`/`@for`, a11y, порядок атрибутов, запрет inline-стилей), настраиваемые селекторы и префиксы пайпов.
- **JavaScript (`createJsConfig`):** строгий пресет для `.js`/`.cjs`/`.mjs`.

## Установка

```bash
npm i -D @snap-tech/eslint-config eslint typescript
```

## Использование

### TypeScript-библиотека (например, `@snap-tech/core`)

```js
// eslint.config.js
const { createTsConfig } = require('@snap-tech/eslint-config');

module.exports = [
  ...createTsConfig({
    tsconfigRootDir: __dirname,
    project: ['tsconfig.lib.json', 'tsconfig.spec.json'],
  }),
];
```

### Angular-библиотека или приложение

```js
// eslint.config.js
const { createAngularConfig } = require('@snap-tech/eslint-config');

module.exports = [
  ...createAngularConfig({
    tsconfigRootDir: __dirname,
    project: ['tsconfig.lib.json', 'tsconfig.spec.json'],
    prefix: 'st',
    directiveStyle: 'camelCase',
    componentStyle: 'kebab-case',
    pipePrefixes: ['st'],
  }),
];
```

Для приложения без обязательного префикса селекторов передайте `prefix: []`.

## Кастомные правила (`@snap-tech/*`)

- **`@snap-tech/single-return`** — требует не более одного `return` в теле функции, и он должен быть последним оператором.
- **`@snap-tech/prefer-arrow-function`** — требует стрелочные функции вместо `function`-объявлений и выражений (с автофиксом; методы классов, генераторы и `export default function` обрабатываются корректно).

## Сборка и тесты

```bash
npm ci
npm run build
npm run lint
npm test
```
