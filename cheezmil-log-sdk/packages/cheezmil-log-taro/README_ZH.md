[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-taro?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-taro
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-taro/dist/esm/index.min.js

[English](./README.md) | 中文

# `@cheezmil/cheezmil-log-taro`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

用于调试 Taro 小程序的 [CheezmilLog](https://www.cheezmillog.org) 客户端 SDK.

## 使用

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-taro';

const cheezmilLog = new CheezmilLog({
  api: 'example.com',
});
```

详细的 API 定义请参考官方文档 [CheezmilLog API](https://www.cheezmillog.org/#/docs/api)。
