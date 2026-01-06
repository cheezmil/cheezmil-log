[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-alipay?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-alipay
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-alipay
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-alipay/dist/iife/index.min.js

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-alipay`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

The client SDK of [CheezmilLog](https://www.cheezmillog.org) used in alipay miniprogram environment.

## Usage

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-alipay';

const cheezmilLog = new CheezmilLog({
  api: 'example.com',
});
```

Please refer to the official documentation for more details [CheezmilLog API](https://www.cheezmillog.org/#/docs/api)。

## Other SDKs

If you are using UniAPP or Taro, we recommend using below SDKs respectively:

- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)
