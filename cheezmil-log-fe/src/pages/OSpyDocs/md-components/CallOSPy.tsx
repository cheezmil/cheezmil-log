import { isCN } from '@/assets/locales';
import OSpy from '@cheezmil/cheezmil-log-plugin-ospy';
import { useEffect } from 'react';

export const CallOSpy = () => {
  useEffect(() => {
    const $oSpy = new OSpy({
      lang: isCN() ? 'zh' : 'en',
    });
    return () => {
      $oSpy.abort();
    };
  }, []);
  return null;
};
