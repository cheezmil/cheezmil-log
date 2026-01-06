[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-alipay?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-alipay
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-alipay
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-alipay/dist/iife/index.min.js

[English](./README.md) | 中文

# `@cheezmil/cheezmil-log-alipay`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

用于调试支付宝小程序的 [CheezmilLog](https://www.cheezmillog.org) 客户端 SDK.

## 使用

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-alipay';

const cheezmilLog = new CheezmilLog({
  api: 'example.com',
});
```

详细的 API 定义请参考官方文档 [CheezmilLog API](https://www.cheezmillog.org/#/docs/api)。

## 其他 SDK

如果你使用 UniAPP 或者 Taro，推荐使用相应的 SDK：

- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)
