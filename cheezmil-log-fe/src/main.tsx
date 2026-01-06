import ReactDOM from 'react-dom/client';
import { App } from './App';
import '@/assets/style/union.less';
import '@/assets/style/initial.less';
import '@/assets/locales/index';
import './init';
import sourceMap from 'source-map-js';

async function initSourceMapInBrowser() {
  (window as any).sourceMap = sourceMap;

  const base = location.pathname.endsWith('/')
    ? location.pathname.slice(0, -1)
    : location.pathname;
  const sourceBaseUrl = `${location.protocol}//${location.host}${base}`;
  const mappingWasmUrl = `${sourceBaseUrl}/source-map/mappings.wasm`;

  try {
    if ((sourceMap as any)?.SourceMapConsumer?.initialize) {
      await (sourceMap as any).SourceMapConsumer.initialize({
        'lib/mappings.wasm': mappingWasmUrl,
      });
    }
  } catch (e) {
    console.error('Failed to initialize source-map wasm:', e);
  }
}

const root = ReactDOM.createRoot(document.querySelector('#root')!);

initSourceMapInBrowser().finally(() => {
  root.render(<App />);
});
