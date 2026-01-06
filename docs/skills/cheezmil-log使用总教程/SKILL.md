---
name: cheezmil-log使用总教程
description: 在前端项目中配置cheezmil-log调试工具后，可让AI直接通过MCP获取前端devtools日志。
---

# cheezmil-log使用教程

## 目录

- 部署并启动服务端
- 服务端配置：`config.yml`
- 项目接入
  - 浏览器（H5）
  - 跨端框架（Taro / UniApp）
  - 原生小程序（微信 / 支付宝）
  - React Native
  - 鸿蒙 App

## 部署并启动服务端

### 使用 Node 方式部署

#### 安装并启动
```bash
npm install -g @cheezmil/cheezmil-log-be@latest
cheezmil-log-be
```

运行后，即可在浏览器访问各个项目的日志：

- `http://localhost:1122`


## （可选）服务端配置：config.yml

cheezmil-log 服务端运行时会自动读取“用户目录”下的 `config.yml` 配置文件（若不存在会自动生成）。

配置文件路径（跨平台）：

- Windows：`%USERPROFILE%\\.cheezmil-log\\config.yml`
- macOS / Linux：`~/.cheezmil-log/config.yml`

下面是一个配置示例：

```yml
# 服务端口
port: '1122'

# 日志回放文件最大大小（MB）
maxLogFileSizeOfMB: 10240

# 日志回放文件最长保存时间（小时）
maxLogLifeTimeOfHour: 720

# 是否允许用户在界面上删除日志
notAllowedDeleteLog: false

# 最大允许房间数量
maxRoomNumber: 500

# 跨域配置
corsConfig:
  # 允许的域名
  allowOrigins:
    - '*'
  # 允许的请求头
  allowHeaders:
    - Origin
    - Authorization
    - Content-Length
    - X-Request-Id
    - Content-Type
    - Referer
    - User-Agent
    - Host
  # 允许的请求方法
  allowMethods:
    - HEAD
    - POST
    - GET
    - OPTIONS
    - PUT
    - DELETE
    - UPDATE
  # 暴露的请求头
  exposeHeaders:
    - X-Request-Id

# 符合 S3 协议的存储配置
storageConfig:
  baseDir: ''
  keyId: ''
  secret: ''
  bucket: ''
  region: ''
  endpoint: ''
  # s3ForcePathStyle=false 表示 virtual-hosted–style api(默认情况)
  # s3ForcePathStyle=true  表示 path-style api
  s3ForcePathStyle: false

# 认证配置
authConfig:
  # 认证密码
  password: ''
  # JWT 密钥
  jwtSecret: ''
  # 令牌过期时间（小时）
  tokenExpiration: 720

# 多实例部署时配置为当前机器 IP 或容器中的 DNS name
selfRpcAddress:
  ip: ''
  port: ''

# 多实例部署配置
rpcAddress:
  - ip: ''
    port: ''
  - ip: ''
    port: ''

# 配置 MySQL 数据库地址，默认使用 SQLite
databaseConfig:
  mysqlUrl: 'user:pass@tcp(localhost:PORT)/dbname?charset=utf8mb4&parseTime=True&loc=Local'
```

## 项目接入

### 浏览器（H5）

#### 方式一：通过 script 引入

第一步：在客户端项目中加载脚本：

```html
<!-- cheezmil-log SDK -->
<script crossorigin="anonymous" src="http://localhost:1122/cheezmil-log/index.min.js"></script>

<!-- 插件（非必须，但建议使用） -->
<script crossorigin="anonymous" src="http://localhost:1122/plugin/data-harbor/index.min.js"></script>
<script crossorigin="anonymous" src="http://localhost:1122/plugin/rrweb/index.min.js"></script>
```

第二步：初始化 SDK 和插件：

```html
<script>
  window.$harbor = new DataHarborPlugin();
  window.$rrweb = new RRWebPlugin();

  [window.$harbor, window.$rrweb].forEach((p) => {
    CheezmilLog.registerPlugin(p);
  });

  window.$cheezmilLog = new CheezmilLog();
</script>
```

#### 方式二：通过 ESM 引入

第一步：安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-browser @cheezmil/cheezmil-log-plugin-data-harbor @cheezmil/cheezmil-log-plugin-rrweb
```

第二步：在代码中引入并实例化：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-browser';
import DataHarborPlugin from '@cheezmil/cheezmil-log-plugin-data-harbor';
import RRWebPlugin from '@cheezmil/cheezmil-log-plugin-rrweb';

window.$harbor = new DataHarborPlugin();
window.$rrweb = new RRWebPlugin();

[window.$harbor, window.$rrweb].forEach((p) => {
  CheezmilLog.registerPlugin(p);
});

// ESM 模式下无法自动分析部署地址，因此必须手动配置以下参数
window.$cheezmilLog = new CheezmilLog({
  api: 'localhost:1122',
  clientOrigin: 'http://localhost:1122',
  enableSSL: false
});
```

### 跨端框架（Taro / UniApp）

Taro/UniApp 属于跨端开发框架（可编译到小程序等多端），这里单独归类。接入流程基本一致：

1. 安装对应平台 SDK
2. 将服务域名加入小程序的 HTTP、WebSocket 请求白名单（除开发环境外通常要求 HTTPS/WSS）
3. 在入口文件引入 SDK 并实例化（可通过配置项自定义行为）
4. 需要弹出调试菜单时，调用 `showPanel()`

#### Taro

安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-taro
```

引入并实例化（示例）：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-taro';
import Taro from '@tarojs/taro';

const $cheezmilLog = new CheezmilLog({
  taro: Taro,
  api: 'localhost:1122',
  enableSSL: false
});

// 弹出调试菜单
// $cheezmilLog.showPanel();
```

#### UniApp

安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-uniapp
```

- 接入示例：

在App.vue中配置

```vue
<script>
// #ifdef MP-WEIXIN
import CheezmilLog from '@cheezmil/cheezmil-log-uniapp'
// #endif

let pageSpyInstance = null

export default {
  onLaunch: function() {
    console.log('App Launch')
    // #ifdef MP-WEIXIN
    this.initCheezmilLog()
    // #endif
  },
  methods: {
    initCheezmilLog() {
      if (pageSpyInstance) return
      pageSpyInstance = new CheezmilLog({
        api: '127.0.0.1:1122',
        enableSSL: false,
        project: '你的项目目录名称',
        title: 'mp-weixin'
      })
    }
  }
}
</script>
```

- 配置说明：本地开发使用`127.0.0.1:1122`，生产环境需要替换为实际服务器地址


### 原生小程序（微信 / 支付宝）

这里的“原生小程序”指不通过 UniApp/Taro 等跨端框架，直接在对应小程序平台按原生方式接入。

接入流程基本一致：

1. 安装对应平台 SDK
2. 将服务域名加入小程序的 HTTP、WebSocket 请求白名单（除开发环境外通常要求 HTTPS/WSS）
3. 在入口文件引入 SDK 并实例化（可通过配置项自定义行为）
4. 需要弹出调试菜单时，调用 `showPanel()`

#### 原生微信小程序

安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-wechat
```

引入并实例化（示例）：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-wechat';

const $cheezmilLog = new CheezmilLog({
  api: 'localhost:1122',
  enableSSL: false
});

// $cheezmilLog.showPanel();
```

#### 原生支付宝小程序

安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-alipay
```

引入并实例化（示例）：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-alipay';

const $cheezmilLog = new CheezmilLog({
  api: 'localhost:1122',
  enableSSL: false
});

// $cheezmilLog.showPanel();
```

### React Native

安装依赖（示例）：

```bash
pnpm add @cheezmil/cheezmil-log-react-native
```

在入口文件中引入 SDK 并实例化（示例）：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-react-native';

new CheezmilLog({
  api: 'localhost:1122',
  enableSSL: false
});
```

如果你使用 `@react-native-async-storage/async-storage`，可使用独立插件（示例）：

```ts
import CheezmilLog from '@cheezmil/cheezmil-log-react-native';
import RNAsyncStoragePlugin from '@cheezmil/cheezmil-log-plugin-rn-async-storage';

CheezmilLog.registerPlugin(new RNAsyncStoragePlugin());
new CheezmilLog({
  api: 'localhost:1122',
  enableSSL: false
});
```

### 鸿蒙 App

在待调试 HAP 目录下安装依赖（示例）：

```bash
ohpm install @cheezmil/cheezmil-log-harmony@^1.0.0
```

在合适的位置引入 SDK 并初始化（以 `EntryAbility` 为例）：

```ts
import { CheezmilLog } from '@cheezmil/cheezmil-log-harmony';
import axiosInstance from 'path/to/your/axios-instance';

export default class EntryAbility extends UIAbility {
  onWindowStageCreate(windowStage: window.WindowStage) {
    new CheezmilLog({
      context: this.context,
      api: 'localhost:1122',
      enableSSL: false,
      axios: axiosInstance
    });
  }
}
```
