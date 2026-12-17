# Changelog

All notable changes to this project will be documented in this file.

## [3.0.0] - 2026-12-17

### Changed

- **Breaking:** Node.js 22 or later is required. The Node entry point uses native Fetch APIs instead of installing polyfills.
- **Breaking:** `ky` 2 replaces `prefixUrl` with `prefix`. Hooks such as `afterResponse` now receive a single object. Read HTTP error bodies from `error.data` and check for an empty response before calling `.json()`.
- **Breaking:** `RepositoryHttp.read()` rejects failed reads instead of treating timeouts, parsing failures and hook errors as cancellations. Vue error refs now expose `unknown`. See the [migration guide](https://github.com/volverjs/data/blob/v3.0.0/README.md#migrating-from-2x).

### Fixed

- The root entry point works with `require()` on Node.js 22.12 and later. TypeScript users can resolve the declarations with NodeNext or Bundler without installing `@types/qs` separately.
- `HttpClient.request()` respects both an external signal and the returned abort handle.

## [3.0.0-beta.1] - 2026-06-15

### Changed

- **BREAKING:** upgraded `ky` to `2.x`, which renames the `HttpClient` option `prefixUrl` to `prefix`. Update every `new HttpClient({ prefixUrl })`, `createHttpClient({ prefixUrl })` and `httpClientOptions: { prefixUrl }` usage to `prefix`.

## [2.0.5] - 2026-06-15

### Fixed

- TypeScript 6 compatibility: removed deprecated `baseUrl`, updated `moduleResolution` to `Bundler`.
- Updated `ky` imports to use the public entry point only, removing internal path dependencies.
- Fixed relative import paths and implicit `any` types in `src/vue/index.ts`.
- `RepositoryHttp` default metadata adapter no longer drops `contentLanguage` when both `Content-Language` and `Accept-Language` response headers are present.
- `useRepositoryHttp` `create()` and `update()` now expose the `item` ref, consistently with `read()`.
- `HttpClientInstance.setBearerToken` type signature now matches the implementation (nullable token and options).

### Added

- `item` ref returned by the `create()` and `update()` Vue composables.

### Internal

- `RepositoryHttp.create()`/`update()` and the Vue repository composables refactored to remove duplication.
- Type-check and tests now cover the `test/` folder; declaration emit moved to a dedicated `tsconfig.build.json`.

## [2.0.4] - 2025-10-09

### Fixed

- Upgrade `ky` dependency to `1.11.0`.

## [2.0.3] - 2025-09-16

### Fixed

- Dependencies update.

## [2.0.2] - 2025-07-22

### Fixed

- Dependencies update.

## [2.0.1] - 2025-07-15

### Fixed

- `TResponse` generic type for a different type of response.

## [2.0.0] - 2025-03-26

### Changed

- `RepositoryHttp` methods `create()` and `update()` always return the `data` property as an array.

### Added

- `RepositoryHttp` methods `create()` and `update()` support for an array of items;
- `RepositoryHttp` methods `create()` and `update()` now return the `item` property as the first element of `data` array.

## [1.0.5] - 2023-08-30

### Fixed

- `Repository` interface options defitnition;
- Dependencies update.

## [1.0.4] - 2023-06-08

### Fixed

- Dependencies update.

## [1.0.3] - 2023-05-15

### Fixed

- Dependencies update.

## [1.0.2] - 2023-05-11

### Added

- `isSuccess` computed for `useRepositoryHttp()` and `useHttpClient()` Vue composable.

## [1.0.1] - 2023-05-11

### Added

- `RepositoryHttp` second TS generic usefull for `responseAdapter`;
- `useRepositoryHttp()` second TS generic for `RepositoryHttp`.

## [1.0.0] - 2023-04-12

### Added

- `RepositoryHttp` JSDoc comments;
- `vue` composables return reactive methods;
- `Hash.djb2` function to generate a hash from a string;
- `removeHttpClient()` composables to remove a `httpClient` instances;
- `httpClientScope` on `RepositoryHttpOptions` to use an existing `httpClient` instance.

### Changed

- `Repository` interface `create()` and `update()` methods now have the `item` as first parameter;
- `Repository` interface methods now return the `responsePromise` instead of `response`;
- `createHttpClient` update parameters with `HttpClientInstanceOptions & { scope?: string }` to manage multple instances
- `useHttpClient` parameter is now the `httpClient` `scope` (optional `string`)
- `useHttpClient` now returns `{ client, request, requestGet, requestPost, requestPut, requestPatch, requestHead, requestDelete }` and not only `client`;
- `useRepositoryHttp` now returns `{ repository, read, create, update, remove }` and not only `repository`;
- `RepositoryHttp` constructor options now support `httpClientOptions: HttpClientOptions` and not only `prefixUrl: string`;
- `RepositoryHttp` constructor template now support `HttpClientUrlTemplate` (`{ template, params }`) and not only `string`.

## [0.0.4] - 2023-03-21

### Added

- Quality gate with tests in build and release pipeline;

## [0.0.3] - 2023-03-21

### Fixed

- build and test with vite and vitest;
- dependencies update.

## [0.0.2] - 2023-03-14

### Fixed

- `RepositoryHttp` Remove structured clone from default request adapter;

## 0.0.1 - 2023-03-13

### Added

- `HttpClient` a class to make HTTP requests with Ky;
- `UrlBuilder` a class to build URLs through a template;
- `RepositoryHttp` an implementation of `Repository` interface to fetch data through `HttpClient`.

[3.0.0]: https://github.com/volverjs/data/compare/v2.0.5...v3.0.0
[3.0.0-beta.1]: https://github.com/volverjs/data/compare/v2.0.5...v3.0.0-beta.1
[2.0.5]: https://github.com/volverjs/data/compare/v2.0.4...v2.0.5
[2.0.4]: https://github.com/volverjs/data/compare/v2.0.3...v2.0.4
[2.0.3]: https://github.com/volverjs/data/compare/v2.0.2...v2.0.3
[2.0.2]: https://github.com/volverjs/data/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/volverjs/data/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/volverjs/data/compare/v1.0.5...v2.0.0
[1.0.5]: https://github.com/volverjs/data/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/volverjs/data/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/volverjs/data/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/volverjs/data/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/volverjs/data/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/volverjs/data/compare/v0.0.4...v1.0.0
[0.0.4]: https://github.com/volverjs/data/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/volverjs/data/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/volverjs/data/compare/v0.0.1...v0.0.2
