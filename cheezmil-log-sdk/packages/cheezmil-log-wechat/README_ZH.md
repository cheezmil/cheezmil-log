[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-wechat?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-wechat
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-wechat
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-wechat/dist/iife/index.min.js

[English](./README.md) | 中文

# `@cheezmil/cheezmil-log-wechat`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

用于调试微信小程序的 [CheezmilLog](https://www.cheezmillog.org) 客户端 SDK.

## 使用

在原生微信小程序中使用 npm 包，请遵循 [npm 支持](https://developers.weixin.qq.com/miniprogram/dev/devtools/npm.html)。

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-wechat';

const cheezmilLog = new CheezmilLog({
  api: 'example.com',
});
```

详细的 API 定义请参考官方文档 [CheezmilLog API](https://www.cheezmillog.org/#/docs/api)。

## 其他 SDK

如果你使用 UniAPP 或者 Taro，推荐使用相应的 SDK：

- [@cheezmil/cheezmil-log-uniapp](https://www.npmjs.com/package/@cheezmil/cheezmil-log-uniapp)
- [@cheezmil/cheezmil-log-taro](https://www.npmjs.com/package/@cheezmil/cheezmil-log-taro)
