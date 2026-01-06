[npm-image]: https://img.shields.io/npm/v/@cheezmil/cheezmil-log-plugin-rrweb?logo=npm&label=version
[npm-url]: https://www.npmjs.com/package/@cheezmil/cheezmil-log-plugin-rrweb
[minified-image]: https://img.shields.io/bundlephobia/min/@cheezmil/cheezmil-log-plugin-rrweb
[minified-url]: https://unpkg.com/browse/@cheezmil/cheezmil-log-plugin-rrweb/dist/iife/index.min.js
[rrweb-repo]: https://github.com/rrweb-io/rrweb
[rrweb-record-options]: https://github.com/rrweb-io/rrweb/blob/master/guide.md#options

English | [中文](./README_ZH.md)

# `@cheezmil/cheezmil-log-plugin-rrweb`

[![SDK version][npm-image]][npm-url]
[![SDK size][minified-image]][minified-url]

> Use `rrweb` under the hood, record the DOM mutation within CheezmilLog, only be available in browser environment.

## Definition

```ts
import { CheezmilLogPlugin } from '@cheezmil/cheezmil-log-types';
import type { recordOptions } from 'rrweb/typings/types';
import type { eventWithTime } from '@rrweb/types';

interface Options extends recordOptions<eventWithTime> {}

declare class RRWebPlugin implements CheezmilLogPlugin {
  constructor(options?: Options);
}

export default RRWebPlugin;
```

`RRWebPlugin` use [`rrweb-record`][rrweb-repo] under the hood, the instantiate options reference [record options][rrweb-record-options].

## Usage

### Load plugin

- Options 1: Load with script

  ```html
  <html>
    <head>
      <!-- 1. Load CheezmilLog -->
      <script src="https://<your-host>/cheezmil-log/index.min.js"></script>
      <!-- 2. Load the DataHarborPlugin plugin -->
      <script src="https://<your-host>/plugin/data-harbor/index.min.js"></script>
      <!-- 3. Load the RRWebPlugin plugin -->
      <script src="https://<your-host>/plugin/rrweb/index.min.js"></script>
      <!-- 4. Register plugin && Init CheezmilLog -->
      <script>
        // 1. Register DataHarborPlugin plugin
        CheezmilLog.registerPlugin(new DataHarborPlugin(config));
        // 2. Register RRWebPlugin plugin
        CheezmilLog.registerPlugin(new RRWebPlugin(options));
        // 3. Init CheezmilLog
        window.$cheezmilLog = new CheezmilLog();
      </script>
    </head>
  </html>
  ```

- Option 2: Import within ESM

  ```ts
  // In your entry file like "main.ts"
  import CheezmilLog from '@cheezmil/cheezmil-log-browser';
  import RRWebPlugin from '@cheezmil/cheezmil-log-plugin-rrweb';

  // Register plugin
  CheezmilLog.registerPlugin(new RRWebPlugin(options));
  // Init CheezmilLog
  window.$cheezmilLog = new CheezmilLog();
  ```

### Replay

The data from 'rrweb-event' is typically larger (more interactions and complex webpage structures result in larger data). When developers debug, real-time transmission can impose a burden on network overhead, and page interactions are not always critical information. Considering these factors, this plugin only dispatch the 'public-data' event ([what's the `public-data` event?](../../docs/plugin.md#behavioral-conventions)) for statistical plugins to collect.
