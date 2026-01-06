[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-plugin-data-harbor?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-plugin-data-harbor
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-plugin-data-harbor
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-plugin-data-harbor/dist/iife/index.min.js

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-plugin-data-harbor`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

The `DataHarborPlugin` can be used in browser environment, providing offline caching and data downloading capabilities.

In the past, remote debugging had a prerequisite that "both the client and debugging server must be online simultaneously." By utilizing the `DataHarborPlugin`, it internally listens for the `"public-data"` event ([what is the `public-data` event?](../../docs/plugin.md#behavioral-conventions)), allowing the offline caching of data. This innovation breaks the previous prerequisite of both the client and debugging server needing to be online simultaneously. When issues are identified by the client, testing colleagues can directly export the data, marking a significant departure from the historical requirement of simultaneous online status for both the client and debugging server.

`DataHarborPlugin` starts collecting data when `new CheezmilLog()` is called. The collected data is stored in client-side memory. When the accumulated data volume reaches 10MB (default value, specified by `maximum`), the data is temporarily stored by generating an Object URL through `URL.createObjectUrl()` and then new data collection continues.

## Definition

```ts
import { CheezmilLogPlugin } from '@cheezmil/cheezmil-log-types';

type DataType = 'console' | 'network' | 'system' | 'storage' | 'rrweb-event';

interface DataHarborConfig {
  // Specify the maximum bytes of single harbor's container.
  // Default 10 * 1024 * 1024.
  maximum?: number;

  // Specify which types of data should be collected
  caredData?: Record<DataType, boolean>;

  // Customize the log's filename
  filename?: () => string;

  // Customize the "Download Log Data"
  // (Version required: @cheezmil/cheezmil-log-plugin-data-harbor^1.0.6)
  onDownload?: (data: CacheMessageItem[]) => void;
}

declare class DataHarborPlugin implements CheezmilLogPlugin {
  constructor(config?: DataHarborConfig);
}

export default DataHarborPlugin;
```

## Usage

### Load plugin

- Options 1: Load with script

  ```html
  <html>
    <head>
      <!-- 1. Load CheezmilLog -->
      <script src="https://<your-host>/cheezmil-log/index.min.js"></script>
      <!-- 2. Load the plugin -->
      <script src="https://<your-host>/plugin/data-harbor/index.min.js"></script>
      <!-- 3. Register plugin && Init CheezmilLog -->
      <script>
        // Register plugin
        window.$harbor = new DataHarborPlugin(config: DataHarborConfig);
        CheezmilLog.registerPlugin(window.$harbor);
        // Init CheezmilLog
        window.$cheezmilLog = new CheezmilLog();
      </script>
    </head>
  </html>
  ```

- Option 2: Import within ESM

  ```ts
  // In your entry file like "main.ts"
  import CheezmilLog from '@cheezmil/cheezmil-log-browser';
  import DataHarborPlugin from '@cheezmil/cheezmil-log-plugin-data-harbor';

  // Register plugin
  window.$harbor = new DataHarborPlugin(config: DataHarborConfig);
  CheezmilLog.registerPlugin(window.$harbor);
  // Init CheezmilLog
  window.$cheezmilLog = new CheezmilLog();
  ```

### Upload / download data

Upon successful integration, the popup that appears after clicking on the floating ball should include `download / upload` buttons.

<img src="./screenshots/modal-en.jpg" alt="Download" height="400" />

If setting `autoRender: false` when instantiating CheezmilLog hides the controls, but you still want the client to be able to upload/download without any action required, you can manipulate it by sending the following code on the debugging panel:

```js
// upload
const url = await window.$harbor.onOfflineLog('upload');

// download
window.$harbor.onOfflineLog('download');
```

### Replay log

Goto the debugger's log list page and click the "Replay log" button, select the file uploaded / downloaded in prev step, now you can use the replay to debug.

<img src="./screenshots/guide-en.jpg" alt="Entry" height="400" />
