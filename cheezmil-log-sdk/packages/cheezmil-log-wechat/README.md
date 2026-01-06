[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-wechat?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-wechat
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-wechat
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-wechat/dist/iife/index.min.js

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-wechat`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

The client SDK of [CheezmilLog](https://www.cheezmillog.org) used in wechat miniprogram environment.

## Usage

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-wechat';

const cheezmilLog = new CheezmilLog({
  api: 'example.com',
});
```

Please refer to the official documentation for more details [CheezmilLog API](https://www.cheezmillog.org/#/docs/api)。

## Other SDKs

If you are using UniAPP or Taro, we recommend using below SDKs respectively:

- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)
