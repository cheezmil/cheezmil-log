[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-plugin-mp-eval?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-plugin-mp-eval
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-plugin-mp-eval
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-plugin-mp-eval/dist/iife/index.min.js

[English](./README.md) | 中文

# `@cheezmil/cheezmil-log-plugin-mp-eval`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

CheezmilLog SDK 的小程序插件，用于小程序环境，使得在小程序环境中动态执行脚本成为可能。

可用于下述小程序 SDK：

- [@cheezmil/cheezmil-log-wechat](https://www.npmjs.com/package/@cheezmil/cheezmil-log-wechat)
- [@cheezmil/cheezmil-log-alipay](https://www.npmjs.com/package/@cheezmil/cheezmil-log-alipay)
- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)

> [!CAUTION]
> 小程序提交审核时请务必删除代码中的该插件，否则会导致审核失败。

## 用法

```ts
// In your entry file like "main.ts"
import CheezmilLog from '@cheezmil/cheezmil-log-wechat';
import MPEvalPlugin from '@cheezmil/cheezmil-log-plugin-mp-eval';

// Register plugin
CheezmilLog.registerPlugin(new MPEvalPlugin());
// Init CheezmilLog
const cheezmilLog = new CheezmilLog();
```
