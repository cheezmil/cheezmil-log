import type { OnInitParams, CheezmilLogPlugin } from '@cheezmil/cheezmil-log-types';
import { makeMessage } from '@cheezmil/cheezmil-log-base';
import socketStore from '../helpers/socket';
import { InitConfig } from '../config';

export default class PagePlugin implements CheezmilLogPlugin {
  public name = 'PagePlugin';

  public static hasInitd = false;

  public $cheezmilLogConfig: InitConfig | null = null;

  public onInit({ config }: OnInitParams<InitConfig>) {
    if (PagePlugin.hasInitd) return;
    PagePlugin.hasInitd = true;

    this.$cheezmilLogConfig = config;

    socketStore.addListener('refresh', ({ source }, reply) => {
      const { data } = source;
      if (data === 'page') {
        const html = PagePlugin.collectHtml();
        const processedByUser =
          this.$cheezmilLogConfig?.dataProcessor?.page?.(html);
        if (processedByUser === false) return;

        const msg = makeMessage('page', html);
        socketStore.dispatchEvent('public-data', msg);
        reply(msg);
      }
    });
  }

  public onReset() {
    PagePlugin.hasInitd = false;
  }

  public static collectHtml() {
    const originHtml = document.documentElement.outerHTML;
    return {
      html: originHtml,
      location: window.location,
    };
  }
}
