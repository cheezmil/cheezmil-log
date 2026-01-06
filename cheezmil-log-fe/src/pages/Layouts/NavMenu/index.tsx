import { isClient } from '@/utils/constants';
import { langType, useLanguage } from '@/utils/useLanguage';
import Icon from '@ant-design/icons';
import { Divider, MenuProps, Dropdown, ConfigProvider, Flex } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import I18nSvg from '@/assets/image/i18n.svg?react';
import OnlineSvg from '@/assets/image/online.svg?react';
import ReplaySvg from '@/assets/image/replay.svg?react';
import i18n from '@/assets/locales';
import { useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import './index.less';
import { CSSTransition } from 'react-transition-group';
import { createPortal } from 'react-dom';
import { useWhere } from '@/utils/useWhere';
import { SettingOutlined } from '@ant-design/icons';

const ALL_LANGS: MenuProps['items'] = [
  {
    key: 'zh',
    label: <span>简体中文</span>,
  },
  {
    key: 'en',
    label: <span>English</span>,
  },
  {
    key: 'ja',
    label: <span>日本語</span>,
  },
  {
    key: 'ko',
    label: <span>한국어</span>,
  },
];

const navDropdownConfig = {
  components: {
    Dropdown: {
      colorBgElevated: '#313131',
      colorText: '#eee',
    },
  },
};

export const NavMenuOnPc = () => {
  const [lang, setLang] = useLanguage();
  const { isOSpy } = useWhere();
  const { t } = useTranslation();
  const langMenus = useMemo(() => {
    return ALL_LANGS.filter((i) => i?.key !== lang);
  }, [lang]);

  return (
    <div className="nav-menu pc">
      {isClient && !isOSpy && (
        <>
          <Link to="/room-list" className="menu-item action online">
            <Flex align="center" gap={8}>
              <Icon component={OnlineSvg} style={{ fontSize: 18 }} />
              <span>{t('common.online-debug')}</span>
            </Flex>
          </Link>
          <Link to="/log-list" className="menu-item action offline">
            <Flex align="center" gap={8}>
              <Icon component={ReplaySvg} style={{ fontSize: 18 }} />
              <span>{t('common.offline-debug')}</span>
            </Flex>
          </Link>
          <Divider type="vertical" className="divider-bg" />
        </>
      )}
      {/* i18n */}
      <div className="menu-item lang">
        <ConfigProvider theme={navDropdownConfig}>
          <Dropdown
            arrow
            menu={{
              items: langMenus,
              onClick: ({ key }) => {
                setLang(key as langType);
                i18n.changeLanguage(key);
                try {
                  localStorage.setItem('cheezmil_log_lang', String(key));
                } catch {}
              },
            }}
          >
            <Flex align="center" gap={8}>
              <Icon component={I18nSvg} style={{ fontSize: 18 }} />
              <span>{t('common.lang')}</span>
            </Flex>
          </Dropdown>
        </ConfigProvider>
      </div>
      <Divider type="vertical" className="divider-bg" />
      <Link
        to="/settings"
        className="menu-item settings"
        aria-label={t('common.settings')}
      >
        <SettingOutlined style={{ fontSize: 18 }} />
      </Link>
    </div>
  );
};

export const NavMenuOnMobile = () => {
  const { isOSpy } = useWhere();
  const [lang, setLang] = useLanguage();
  const { t } = useTranslation();
  const [expand, setExpand] = useState(false);
  const fixedMenuRef = useRef<HTMLDivElement | null>(null);

  return (
    <>
      <div className="nav-menu mobile">
        <Link
          to="/settings"
          className="menu-item settings"
          aria-label={t('common.settings')}
        >
          <SettingOutlined style={{ fontSize: 18 }} />
        </Link>
        <button
          className={clsx('menu-hamburger', {
            'is-expanded': expand,
          })}
          onClick={() => {
            setExpand(!expand);
          }}
        >
          <div className="hamburger-box">
            <div className="hamburger-item top" />
            <div className="hamburger-item middle" />
            <div className="hamburger-item bottom" />
          </div>
        </button>
      </div>
      {createPortal(
        <CSSTransition
          nodeRef={fixedMenuRef}
          in={expand}
          timeout={200}
          classNames="fixed-menu-fade"
          mountOnEnter
          unmountOnExit
        >
          <div ref={fixedMenuRef} className="fixed-menu">
            {isClient && !isOSpy && (
              <>
                <Link
                  to="/room-list"
                  className="menu-item action online"
                  onClick={() => {
                    setExpand(false);
                  }}
                >
                  <Flex align="center" gap={8}>
                    <Icon component={OnlineSvg} style={{ fontSize: 18 }} />
                    <span>{t('common.online-debug')}</span>
                  </Flex>
                </Link>
                <Link
                  to="/log-list"
                  className="menu-item action offline"
                  onClick={() => {
                    setExpand(false);
                  }}
                >
                  <Flex align="center" gap={8}>
                    <Icon component={ReplaySvg} style={{ fontSize: 18 }} />
                    <span>{t('common.offline-debug')}</span>
                  </Flex>
                </Link>
              </>
            )}
            {/* i18n */}
            <div
              className="menu-item lang"
              onClick={() => {
                const newLang = lang === 'en' ? 'zh' : 'en';
                setLang(newLang);
                i18n.changeLanguage(newLang);
                try {
                  localStorage.setItem('cheezmil_log_lang', String(newLang));
                } catch {}
                setExpand(false);
              }}
            >
              <Flex align="center" gap={8}>
                <Icon component={I18nSvg} style={{ fontSize: 18 }} />
                <span>{t('common.lang')}</span>
              </Flex>
            </div>
            <Link
              to="/settings"
              className="menu-item settings"
              onClick={() => {
                setExpand(false);
              }}
            >
              <Flex align="center" gap={8}>
                <SettingOutlined style={{ fontSize: 18 }} />
                <span>{t('common.settings')}</span>
              </Flex>
            </Link>
          </div>
        </CSSTransition>,
        document.querySelector('header') || document.body,
      )}
    </>
  );
};
