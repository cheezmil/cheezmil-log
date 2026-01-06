import { isClient } from '@/utils/constants';
import { version } from '../../../../package.json';
import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import logoWebp from '@/assets/image/logo.webp';
import OSpySvg from '@/assets/image/o-spy.svg?react';
import Icon from '@ant-design/icons';
import Title from 'antd/es/typography/Title';
import './index.less';
import { useWhere } from '@/utils/useWhere';
import clsx from 'clsx';

export const Logo = () => {
  const where = useWhere();

  const config = useMemo(() => {
    const { isOSpy } = where;
    if (isOSpy) {
      return {
        image: OSpySvg,
        name: 'O-Spy',
        link: '/o-spy',
      };
    }
    return {
      image: null,
      imageUrl: logoWebp,
      name: 'CheezmilLog',
      link: '/',
    };
  }, [where]);

  return (
    <Link
      to={config.link}
      className={clsx('logo', {
        'in-ospy': where.isOSpy,
      })}
    >
      {config.image ? (
        <Icon component={config.image} className="logo-icon" />
      ) : (
        <img className="logo-icon" src={config.imageUrl} alt={config.name} />
      )}
      <Title level={4} className="logo-name">
        {config.name}
        {isClient && <span className="cheezmil-log-version">v{version}</span>}
      </Title>
    </Link>
  );
};
