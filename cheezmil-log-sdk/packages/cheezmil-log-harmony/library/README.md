[cheezmil-log-web]: https://github.com/cheezmil/cheezmil-log.git 'cheezmil-log-web'
[sdk-version]: https://harmony.blucas.me/badge/version/@huolala/cheezmil-log-harmony
[sdk-size]: https://harmony.blucas.me/badge/size/@huolala/cheezmil-log-harmony

# `@huolala/cheezmil-log-harmony`

![SDK version][sdk-version]

<div align="center">
    <img src="https://cheezmillog.blucas.me/public/img/logo.svg" height="100" />
    <h1>CheezmilLog for HarmonyOS</h1>
    <p>CheezmilLog 是一款可以调试 Web / 小程序 / 鸿蒙等端的开源平台。</p>
    <a href="https://www.producthunt.com/posts/cheezmillog?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-cheezmillog" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=429852&theme=light" alt="CheezmilLog - Remote&#0032;debugging&#0032;as&#0032;seamless&#0032;as&#0032;local&#0032;debugging&#0046; | Product Hunt" height="36" /></a> <a href="https://news.ycombinator.com/item?id=38679798" target="_blank"><img src="https://hackernews-badge.vercel.app/api?id=38679798" alt="CheezmilLog - Remote&#0032;debugging&#0032;as&#0032;seamless&#0032;as&#0032;local&#0032;debugging&#0046; | Hacker News" height="36" /></a>
</div>

## 简介

`@huolala/cheezmil-log-harmony` 是由货拉拉开源项目 [CheezmilLog][cheezmil-log-web] 在鸿蒙端实现的 SDK。 CheezmilLog
用于本地开发调试、远程调试用户设备，支持调试 WEB / 小程序 / 鸿蒙等平台，更多细节内容介绍请参考 [主仓库][cheezmil-log-web]。

## 版本兼容性

- `@huolala/cheezmil-log-harmony@1.x`：基于 API 9 版本开发；
- `@huolala/cheezmil-log-harmony@2.0.x`：基于 API 11 版本开发；
- `@huolala/cheezmil-log-harmony@2.1.x`：基于 API 16 版本开发；

## 能力概览

### console 打印日志

![console 打印日志](https://cheezmillog.blucas.me/public/img/console.svg)

### 项目报错

![项目报错](https://cheezmillog.blucas.me/public/img/error.svg)

### 网络请求

![网络请求](https://cheezmillog.blucas.me/public/img/network.svg)

### 应用数据

![应用数据](https://cheezmillog.blucas.me/public/img/storage.svg)

## 开始使用

> 在引入 SDK 前请先部署 CheezmilLog 服务，部署方式请参考 [CheezmilLog 部署教程](https://github.com/cheezmil/cheezmil-log/blob/main/README_ZH.md#如何使用)。

部署成功后，接下来需要在项目中引入 HAR SDK：

- 第一步在你的 HAP 项目目录下安装；

```bash
$ ohpm install @huolala/cheezmil-log-harmony
```

- 第二步在项目中引入 SDK 并实例化；

```typescript
// 在你的 HAP 中引入 SDK 并实例化
// 本示例演示在 src/main/ets/Entry/EntryAbility.ts 文件中操作

import { CheezmilLog } from '@huolala/cheezmil-log-harmony';
import axiosInstance from 'path/to/your/axios';

export default class EntryAbility extends UIAbility {
  onWindowStageCreate(windowStage: window.WindowStage) {
    const $cheezmilLog = new CheezmilLog({
      context: this.context,

      // CheezmilLog 服务的域名
      // 假设服务部署在 https://example.com 则填写 "example.com"
      api: '<your-cheezmillog-server-host>',

      // CheezmilLog 部署的服务是否 https 访问，默认为 true
      enableSSL: true,

      // 项目代码中 @ohos/axios 的实例或者类，用于查看网络请求信息
      axios: axiosInstance,
    });
  }
}
```

以上就是引入 CheezmilLog 的全部内容！之后请启动模拟器或设备，接着打开浏览器前往 CheezmilLog 服务就可以正式开启调试。

CheezmilLog 默认会在 DevEcho Studio 的 Log 面板中输出调试的连接信息；同时你也可以使用下面的方法手动弹窗查看：

```typescript
$cheezmilLog.showPanel(); // 2.1.0 新增
```
