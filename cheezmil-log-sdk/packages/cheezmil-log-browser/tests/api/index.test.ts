import Request from 'cheezmil-log-browser/src/api';
import { Config } from 'cheezmil-log-browser/src/config';

describe('Web API utils fn', () => {
  it('getScheme', () => {
    const originLink = Config.scriptLink;

    // <script src="https://exp.com/cheezmil-log/index.min.js"></script>
    Config.scriptLink = 'https://exp.com/cheezmil-log/index.min.js';
    const config1 = new Config();
    config1.mergeConfig({
      api: 'example.com',
      clientOrigin: 'https://example.com',
    });
    const request1 = new Request(config1.get());
    expect(request1.getScheme()).toEqual(['https://', 'wss://']);

    // <script src="http://exp.com/cheezmil-log/index.min.js"></script>
    Config.scriptLink = 'http://exp.com/cheezmil-log/index.min.js';
    const config2 = new Config();
    config2.mergeConfig({
      api: 'example.com',
      clientOrigin: 'http://example.com',
    });
    const request2 = new Request(config2.get());
    expect(request2.getScheme()).toEqual(['http://', 'ws://']);

    // <script src="some-others://like-chrome-extension/cheezmil-log/index.min.js"></script>
    Config.scriptLink =
      'some-others://like-chrome-extension/cheezmil-log/index.min.js';
    const config3 = new Config();
    config3.mergeConfig({
      api: 'example.com',
      clientOrigin: 'http://example.com',
    });
    const request3 = new Request(config3.get());
    expect(request3.getScheme()).toEqual(['https://', 'wss://']);

    // reset to default
    Config.scriptLink = originLink;
  });
});
