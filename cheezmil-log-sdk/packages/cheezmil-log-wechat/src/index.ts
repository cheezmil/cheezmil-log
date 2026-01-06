import CheezmilLog, { setMPSDK, Client } from '@cheezmil/cheezmil-log-mp-base';
import { SpyClient } from '@cheezmil/cheezmil-log-types';

declare const wx: any;

setMPSDK(wx);

const info = wx.getSystemInfoSync();
const [osName, osVersion] = info.system.toLowerCase().split(' ');
CheezmilLog.client = new Client(
  {
    osType: (info.platform !== 'devtools' // NOTE: 小程序独有
      ? info.platform.toLowerCase()
      : osName) as SpyClient.OS,
    sdk: 'mp-wechat',
    browserType: 'mp-wechat',
    osVersion,
    browserVersion: info.version,
    isDevTools: info.platform === 'devtools',
    sdkVersion: PKG_VERSION,
  },
  info,
);

export default CheezmilLog;
