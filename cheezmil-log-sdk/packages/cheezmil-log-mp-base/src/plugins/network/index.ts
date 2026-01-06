// eslint-disable no-case-declarations
import type { OnInitParams, CheezmilLogPlugin } from '@cheezmil/cheezmil-log-types';
import { NetworkProxyBase } from '@cheezmil/cheezmil-log-base';
import RequestProxy from './proxy/request';
import { InitConfig } from '../../config';

export default class NetworkPlugin implements CheezmilLogPlugin {
  public name = 'NetworkPlugin';

  public requestProxy: RequestProxy | null = null;

  public static hasInitd = false;

  public onInit({ config, client }: OnInitParams<InitConfig>) {
    if (NetworkPlugin.hasInitd) return;
    NetworkPlugin.hasInitd = true;
    NetworkProxyBase.dataProcessor = config.dataProcessor.network;

    this.requestProxy = new RequestProxy({ client });
  }

  public onReset() {
    this.requestProxy?.reset();
    NetworkPlugin.hasInitd = false;
  }
}
