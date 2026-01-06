import { NetworkProxyBase } from '@cheezmil/cheezmil-log-base/dist/network/base';
import socketStore from '../../../helpers/socket';

export default class RNNetworkProxyBase extends NetworkProxyBase {
  constructor() {
    super(socketStore);
  }
}
