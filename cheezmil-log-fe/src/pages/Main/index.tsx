import { Flex } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import './index.less';

export const Main = () => {
  const { t } = useTranslation();
  return (
    <div className="home-page luxury-home">
      <Flex vertical align="center" justify="center" className="luxury-home-inner" gap={16}>
        <div className="luxury-title">CheezmilLog</div>
        <div className="luxury-subtitle">{t('common.start-debug')}</div>
        <Flex gap={16} wrap="wrap" justify="center">
          <Link to="/room-list" className="luxury-card">
            <div className="luxury-card-title">{t('common.online-debug')}</div>
            <div className="luxury-card-desc">{t('common.online-debug-desc')}</div>
          </Link>
          <Link to="/log-list" className="luxury-card">
            <div className="luxury-card-title">{t('common.offline-debug')}</div>
            <div className="luxury-card-desc">{t('common.offline-debug-desc')}</div>
          </Link>
        </Flex>
      </Flex>
    </div>
  );
};
