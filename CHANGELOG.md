# Changelog

## [1.0.0] — unreleased

### Добавлено

- `createJsConfig()` — строгий пресет для JavaScript (`@eslint/js` + `@stylistic`).
- `createTsConfig(options)` — строгий пресет для TypeScript (`typescript-eslint`, `@stylistic`, `simple-import-sort`, `unused-imports`, `@snap-tech/single-return`, `@snap-tech/prefer-arrow-function`).
- `createAngularConfig(options)` — пресет поверх TypeScript для Angular-библиотек и приложений (`angular-eslint` TS + строгие правила шаблонов `**/*.html` с поддержкой `@if`/`@for`, настраиваемые селекторы и префиксы пайпов).
- `snapTechPlugin` — кастомные правила `@snap-tech/single-return` и `@snap-tech/prefer-arrow-function` (с автофиксом).
