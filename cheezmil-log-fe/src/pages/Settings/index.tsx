import { Card, Divider, Flex, Radio, Switch, Typography } from 'antd';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './index.less';
import { useUISettingsStore } from '@/store/ui-settings';

export const Settings = () => {
  const { t } = useTranslation();

  const {
    loaded,
    saving,
    defaultHomePath,
    hideMPEvalPluginTip,
    load,
    save,
  } = useUISettingsStore();

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  return (
    <div className="settings-page">
      <Typography.Title level={2} className="settings-page__title">
        {t('common.settings')}
      </Typography.Title>

      <Card className="settings-page__card" size="small">
        <Typography.Title level={5} className="settings-page__section-title">
          {t('settings.home.sections.page')}
        </Typography.Title>
        <div className="settings-page__section">
          <Typography.Text strong>
            {t('settings.home.default-home.title')}
          </Typography.Text>
          <div className="settings-page__subtext">
            {t('settings.home.default-home.desc')}
          </div>

          <Radio.Group
            value={defaultHomePath}
            onChange={(e) => {
              save({ defaultHomePath: e.target.value });
            }}
            disabled={!loaded || saving}
          >
            <Flex vertical gap={10} style={{ marginTop: 10 }}>
              <Radio value="/room-list">{t('settings.home.room-list')}</Radio>
              <Radio value="/log-list">{t('settings.home.log-list')}</Radio>
            </Flex>
          </Radio.Group>
        </div>

        <Divider style={{ marginBlock: 16 }} />

        <Typography.Title level={5} className="settings-page__section-title">
          {t('settings.home.sections.mini-program')}
        </Typography.Title>
        <div className="settings-page__section">
          <Flex align="center" justify="space-between" gap={16} wrap>
            <div>
              <Typography.Text strong>
                {t('settings.home.mp-eval-tip.title')}
              </Typography.Text>
              <div className="settings-page__subtext">
                {t('settings.home.mp-eval-tip.desc')}
              </div>
            </div>
            <Switch
              checked={hideMPEvalPluginTip}
              onChange={(checked) => {
                save({ hideMPEvalPluginTip: checked });
              }}
              disabled={!loaded || saving}
            />
          </Flex>
        </div>

        <Divider style={{ marginBlock: 16 }} />

        <Typography.Title level={5} className="settings-page__section-title">
          {t('settings.home.sections.general')}
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          暂无通用设置。
        </Typography.Paragraph>
      </Card>
    </div>
  );
};

export default Settings;
