import { ConfigProvider } from 'antd';
import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import RouteConfig from './routes/config';
import zh from 'antd/es/locale/zh_CN';
import en from 'antd/es/locale/en_US';
import ja from 'antd/es/locale/ja_JP';
import ko from 'antd/es/locale/ko_KR';
import { langType, useLanguage } from './utils/useLanguage';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { Locale } from 'antd/es/locale';
import dayjs from 'dayjs';
import { CNUserModal } from './components/CNUserModal';
import { DropFile } from './components/DropFile';
import { AuthProvider } from './utils/AuthContext';
import { useUISettingsStore } from './store/ui-settings';

const localeConfig: Record<langType, Locale> = {
  zh,
  en,
  ja,
  ko,
};

export const App = () => {
  const [lang] = useLanguage();
  const loadUISettings = useUISettingsStore((s) => s.load);

  useEffect(() => {
    dayjs.locale(localeConfig[lang].locale);
  }, [lang]);

  useEffect(() => {
    loadUISettings();
  }, [loadUISettings]);

  return (
    <React.StrictMode>
      <BrowserRouter>
        <ErrorBoundary>
          <ConfigProvider
            locale={localeConfig[lang]}
            theme={{
              token: {
                colorLink: '#b08d57',
                colorPrimary: '#b08d57',
                colorPrimaryBg: '#fbf6ea',
              },
            }}
          >
            <AuthProvider>
              <CNUserModal />
              <RouteConfig />
              <DropFile />
            </AuthProvider>
          </ConfigProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </React.StrictMode>
  );
};
