import { NetworkProxyBase } from '@cheezmil/cheezmil-log-base';
import socketStore from '../../../helpers/socket';

export default class WebNetworkProxyBase extends NetworkProxyBase {
  constructor() {
    super(socketStore);
  }
}
