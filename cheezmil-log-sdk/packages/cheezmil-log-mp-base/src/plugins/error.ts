import { atom } from '@cheezmil/cheezmil-log-base/dist/atom';
import { makeMessage } from '@cheezmil/cheezmil-log-base/dist/message';
import { formatErrorObj } from '@cheezmil/cheezmil-log-base/dist/utils';
import type {
  SpyConsole,
  CheezmilLogPlugin,
  OnInitParams,
} from '@cheezmil/cheezmil-log-types/index';
import socketStore from '../helpers/socket';
import { getMPSDK, getOriginMPSDK } from '../helpers/mp-api';
import { InitConfig } from '../config';

// TODO this plugin should test on multiple platforms
export default class ErrorPlugin implements CheezmilLogPlugin {
  public name = 'ErrorPlugin';

  public static hasInitd = false;

  constructor() {
    this.errorHandler = this.errorHandler.bind(this);
    this.unhandledRejectionHandler = this.unhandledRejectionHandler.bind(this);
  }

  public $cheezmilLogConfig: InitConfig | null = null;

  public onInit({ config }: OnInitParams<InitConfig>) {
    if (ErrorPlugin.hasInitd) return;
    ErrorPlugin.hasInitd = true;

    this.$cheezmilLogConfig = config;
    this.onUncaughtError();
    this.onUnhandledRejectionError();
  }

  public onReset() {
    const mp = getOriginMPSDK();
    if (mp.canIUse('offError')) {
      mp.offError(this.errorHandler);
    }
    if (mp.canIUse('offUnhandledRejection')) {
      mp.offUnhandledRejection(this.unhandledRejectionHandler);
    }
    ErrorPlugin.hasInitd = false;
  }

  public errorHandler(error: { message: string; stack: string }) {
    if (!ErrorPlugin.hasInitd) {
      return;
    }
    if (error.stack || error.message) {
      /* c8 ignore start */
      const { message, stack } = error;
      this.sendMessage(stack || message, formatErrorObj(error));
      /* c8 ignore stop */
    } else {
      // When the error does not exist, use default information
      const defaultMessage =
        '[CheezmilLog] An unknown error occurred and no message or stack trace available';
      this.sendMessage(defaultMessage, null);
    }
  }

  public unhandledRejectionHandler(evt: { reason: string }) {
    if (!ErrorPlugin.hasInitd) {
      return;
    }
    this.sendMessage('UnHandled Rejection', {
      name: 'unhandledrejection',
      message: evt.reason,
    });
  }

  public onUncaughtError() {
    const mp = getMPSDK();
    if (mp.canIUse('onError')) {
      mp.onError(this.errorHandler);
    }
  }

  public onUnhandledRejectionError() {
    const mp = getMPSDK();
    // Promise unhandledRejection Error
    if (mp.canIUse('onUnhandledRejection')) {
      mp.onUnhandledRejection(this.unhandledRejectionHandler);
    }
  }

  public sendMessage(
    data: any,
    errorDetail: SpyConsole.DataItem['errorDetail'] | null,
  ) {
    // Treat `error` data as `console`
    const error = {
      logType: 'error',
      logs: [data],
      time: Date.now(),
      // TODO: more mp types
      url: 'wx:light-app', // window.location.href,
      errorDetail,
    };
    const processedByUser = this.$cheezmilLogConfig?.dataProcessor?.console?.(
      error as SpyConsole.DataItem,
    );
    if (processedByUser === false) return;

    error.logs = error.logs.map((l) => atom.transformToAtom(l));
    const message = makeMessage('console', error);
    socketStore.dispatchEvent('public-data', message);
    socketStore.broadcastMessage(message);
  }
}
