[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-plugin-rn-async-storage?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-plugin-rn-async-storage
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-plugin-rn-async-storage
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-plugin-rn-async-storage/dist/iife/index.min.js

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-plugin-rn-async-storage`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

This plugin is used in React Native environment to inspect the data in AsyncStorage.

This plugin can only be registered in CheezmilLog ReactNative SDK: [`@cheezmil/cheezmil-log-react-native`](https://www.npmjs.com/package/@cheezmil/cheezmil-log-react-native).

## Usage

```ts
// In your entry file like "main.ts"
import CheezmilLog from '@cheezmil/cheezmil-log-react-native';
import AsyncStoragePlugin from '@cheezmil/cheezmil-log-plugin-rn-async-storage';

// Register plugin
CheezmilLog.registerPlugin(new AsyncStoragePlugin());
// Init CheezmilLog
const cheezmilLog = new CheezmilLog();
```

After that, enter the debug room on CheezmilLog web page and you can see the data in Storage -> AsyncStorage.
