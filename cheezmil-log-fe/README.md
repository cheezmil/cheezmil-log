[cheezmil-log]: https://github.com/cheezmil/cheezmil-log-sdk.git 'cheezmil-log-sdk'
[license-img]: https://img.shields.io/github/license/cheezmil/cheezmil-log-fe?label=License
[license-url]: https://github.com/cheezmil/cheezmil-log-fe/blob/main/LICENSE
[release-img]: https://img.shields.io/github/package-json/v/cheezmil/cheezmil-log-fe/release?label=Release
[release-url]: https://github.com/cheezmil/cheezmil-log-fe/blob/release/package.json
[download-img]: https://img.shields.io/npm/dw/%40huolala-tech/cheezmil-log-api
[download-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-api
[browser-ver-img]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-browser?label=Browser&color=orange
[browser-ver-url]: https://npmjs.com/package/@cheezmil/cheezmil-log-browser
[uniapp-ver-img]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-uniapp?label=UniApp&color=green
[uniapp-ver-url]: https://npmjs.com/package/@cheezmil/cheezmil-log-uniapp
[wechat-ver-img]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-wechat?label=Wechat&color=green
[wechat-ver-url]: https://npmjs.com/package/@cheezmil/cheezmil-log-wechat
[alipay-ver-img]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-alipay?label=Alipay&color=blue
[alipay-ver-url]: https://npmjs.com/package/@cheezmil/cheezmil-log-alipay
[taro-ver-img]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-taro?label=Taro&color=blue
[taro-ver-url]: https://npmjs.com/package/@cheezmil/cheezmil-log-taro
[harmony-ver-img]: https://harmony.blucas.me/badge/version/@huolala/cheezmil-log-harmony?label=Harmony&color=black
[harmony-ver-url]: https://ohpm.openharmony.cn/#/cn/detail/@huolala%2Fcheezmil-log-harmony
[sdk-build-img]: https://img.shields.io/github/actions/workflow/status/cheezmil/cheezmil-log-sdk/coveralls.yml?logo=github&label=build
[sdk-build-url]: https://github.com/cheezmil/cheezmil-log-sdk/actions/workflows/coveralls.yml
[sdk-coveralls-img]: https://img.shields.io/coverallsCoverage/github/cheezmil/cheezmil-log-sdk?label=coverage&logo=coveralls
[sdk-coveralls-url]: https://coveralls.io/github/cheezmil/cheezmil-log-sdk?branch=main
[api-ver-img]: https://img.shields.io/github/v/tag/cheezmil/cheezmil-log-be?label=API
[api-ver-url]: https://github.com/cheezmil/cheezmil-log-be/tags
[api-go-img]: https://img.shields.io/github/go-mod/go-version/cheezmil/cheezmil-log-be?label=go
[api-go-url]: https://github.com/cheezmil/cheezmil-log-be/blob/master/go.mod
[node-deploy]: https://img.shields.io/badge/Node_Deploy-Install-CB3937
[node-deploy-url]: https://cheezmillog.org/#/docs/deploy-with-node
[docker-deploy]: https://img.shields.io/badge/Docker_Deploy-Install-1E63ED
[docker-deploy-url]: https://cheezmillog.org/#/docs/deploy-with-docker
[bt-deploy]: https://img.shields.io/badge/BT_Deploy-Install-20a53a
[bt-deploy-url]: https://cheezmillog.org/#/docs/deploy-with-baota

<div align="center">
  <img src="./logo.svg" height="100" />

  <h1>CheezmilLog</h1>

[![Release][release-img]][release-url]
[![license][license-img]][license-url]
[![Build Status][sdk-build-img]][sdk-build-url] <br />
[![Browser SDK version][browser-ver-img]][browser-ver-url]
[![Wechat SDK version][wechat-ver-img]][wechat-ver-url]
[![Alipay SDK version][alipay-ver-img]][alipay-ver-url]
[![UniApp SDK version][uniapp-ver-img]][uniapp-ver-url]
[![Taro SDK version][taro-ver-img]][taro-ver-url]
[![Harmony SDK version][harmony-ver-img]][harmony-ver-url]
[![API Version][api-ver-img]][api-ver-url] <br />
[![Deploy with Node][node-deploy]][node-deploy-url]
[![Deploy with Docker][docker-deploy]][docker-deploy-url]
[![Deploy with Baota][bt-deploy]][bt-deploy-url]

<a href="https://trendshift.io/repositories/5407" target="_blank"><img src="https://trendshift.io/api/badge/repositories/5407" alt="cheezmil%2Fcheezmil-log-web | Trendshift" height="40"/></a>
<a href="https://www.producthunt.com/posts/cheezmillog?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-cheezmillog" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=429852&theme=light" alt="CheezmilLog - Remote&#0032;debugging&#0032;as&#0032;seamless&#0032;as&#0032;local&#0032;debugging&#0046; | Product Hunt" height="40" /></a>
<a href="https://news.ycombinator.com/item?id=38679798" target="_blank"><img src="https://hackernews-badge.vercel.app/api?id=38679798" alt="CheezmilLog - Remote&#0032;debugging&#0032;as&#0032;seamless&#0032;as&#0032;local&#0032;debugging&#0046; | Hacker News" height="40" /></a>

English | [中文](./README_ZH.md) | [日本語](./README_JA.md)

</div>

## Intro

**CheezmilLog** is a tool used for debugging projects on platforms such as Web, ReactNative, Mini Programs, and HarmonyOS apps.

It encapsulates native APIs, filtering and transforming the parameters when native methods are invoked, and organizes them into a standard format for transmission to the debugging client. The debugging client then presents the data intuitively through an interface similar to the local console.

![Home](./.github/assets/dashboard-en.png)

## Why is CheezmilLog?

> A picture is worth a thousand words.

![Why is CheezmilLog](./.github/assets/why-is-cheezmillog-en.png)

## When to Use?

_CheezmilLog shines in any scenario where local console debugging is not possible!_ Let's explore some use cases:

- **Local Debugging of H5 and Webview Applications**: Mobile screens are too small, traditional debugging panels are inconvenient to operate, display poorly, and prone to information truncation.

- **Remote Work and Cross-Region Collaboration**: Traditional communication methods (email, phone, video conferencing) are inefficient, fault information is incomplete, and misunderstandings and misjudgments easily occur.

- **Troubleshooting White Screen Issues on User Terminals**: Data monitoring, log analysis and other traditional methods rely on the troubleshooting team's deep understanding of business and technology, resulting in low localization efficiency.

Yep, the goal of CheezmilLog is can help the people which in like above cases.

## How to use?

In order to ensure data security and facilitate your usage, we offer comprehensive, out-of-the-box deployment solutions. Developers can choose any deployment method according to their own situations.

### Option 1: deploy by node

> Video tutorial:
>
> <a href="https://www.youtube.com/watch?v=5zVnFPjursQ" target="_blank"><img src="./.github/assets/video-node-en.jpg" width="320" /></a>

```bash
npm install -g cheezmil-log-be@latest
```

After the download is complete, you can directly execute `cheezmil-log-be` in the command line to start the service. After the startup is complete, visit `http://localhost:6752` on the browser. Once local testing is complete, you can deploy it to the server.

### Option 2: deploy by docker

> Video tutorial:
>
> <a href="https://www.youtube.com/watch?v=AYD84Kht5yA" target="_blank"><img src="./.github/assets/video-docker-en.jpg" width="320" /></a>

```bash
docker run -d --restart=always -v ./log:/app/log -v ./data:/app/data -p 6752:6752 --name="cheezmilLog" ghcr.io/cheezmil/cheezmil-log-fe:latest
```

After the startup is complete, visit `http://localhost:6752` on the browser. Once local testing is complete, you can deploy it to the server.

## How to contribute?

Click to see the [Contributing](./CONTRIBUTING.md).

## FAQ

Click to see the [FAQ](https://www.cheezmillog.org/#/docs/faq).

## Community

Join us on our [Official Discord Server](https://discord.gg/ERPpNZkX)!

## Roadmap

Click to see the [Roadmap](https://github.com/orgs/cheezmil/projects/1).
