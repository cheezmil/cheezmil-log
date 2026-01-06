[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-plugin-mp-eval?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-plugin-mp-eval
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-plugin-mp-eval
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-plugin-mp-eval/dist/iife/index.min.js

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-plugin-mp-eval`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

The `MPEvalPlugin` is used in mini program SDK of CheezmilLog, making it possible to run dynamic scripts in the mini program environment.

Available mini program SDKs include:

- [@cheezmil/cheezmil-log-wechat](https://www.npmjs.com/package/@cheezmil/cheezmil-log-wechat)
- [@cheezmil/cheezmil-log-alipay](https://www.npmjs.com/package/@cheezmil/cheezmil-log-alipay)
- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)

> [!CAUTION]
> When submitting the mini program for review, be sure to delete this plugin in the code, otherwise the review will fail.

## Usage

```ts
// In your entry file like "main.ts"
import CheezmilLog from '@cheezmil/cheezmil-log-wechat';
import MPEvalPlugin from '@cheezmil/cheezmil-log-plugin-mp-eval';

// Register plugin
CheezmilLog.registerPlugin(new MPEvalPlugin());
// Init CheezmilLog
const cheezmilLog = new CheezmilLog();
```
