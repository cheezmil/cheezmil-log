import ErrorPlugin from 'cheezmil-log-mp-base/src/plugins/error';
import { mp } from '../setup';
import { OnInitParams } from 'packages/cheezmil-log-types';
import { Config, InitConfig } from 'cheezmil-log-mp-base/src/config';
import socket from 'cheezmil-log-mp-base/src/helpers/socket';
import { atom } from 'cheezmil-log-base/src';

const initParams = {
  config: new Config().mergeConfig({ api: 'example.com' }),
  socketStore: socket,
  atom,
} as OnInitParams<InitConfig>;
const plugin = new ErrorPlugin();

beforeEach(() => {
  plugin.onInit(initParams);
});

const errorOccupied = jest.spyOn(ErrorPlugin.prototype, 'sendMessage');
afterEach(() => {
  errorOccupied.mockClear();
  plugin.onReset();
});

describe('Error plugin', () => {
  it('Trigger error', () => {
    mp.trigger('onError', new Event('error'));
    mp.trigger('onUnhandledRejection', new Event('unhandledrejection'));
    expect(errorOccupied).toHaveBeenCalledTimes(2);
  });

  it('Should handle error event without error object', () => {
    mp.trigger('onError', new Event('error'));

    expect(errorOccupied).toHaveBeenCalledTimes(1);
    expect(errorOccupied).toHaveBeenCalledWith(
      '[CheezmilLog] An unknown error occurred and no message or stack trace available',
      null,
    );
  });
});
