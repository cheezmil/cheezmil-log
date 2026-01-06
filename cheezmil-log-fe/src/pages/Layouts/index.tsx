import { Col, Flex, Layout, Row } from 'antd';
import { Outlet } from 'react-router-dom';
import './index.less';
import { Suspense, useEffect } from 'react';
import { LoadingFallback } from '@/components/LoadingFallback';
import { NavMenuOnPc, NavMenuOnMobile } from './NavMenu';
import { isDoc } from '@/utils/constants';
import { Logo } from './Logo';
import { useWhere } from '@/utils/useWhere';
import { useTitle } from 'ahooks';
import { useDarkTheme } from '@/utils/useDarkTheme';
const { Header, Content } = Layout;

export const Layouts = () => {
  const isDark = useDarkTheme();
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const { isOSpy } = useWhere();
  useTitle(isOSpy ? 'O-Spy' : 'CheezmilLog');

  return (
    <Layout className="layouts">
      <Header>
        <Row justify="space-between" align="middle" className="header">
          <Col className="header-left">
            <Flex gap={20} align="center">
              <Logo />
            </Flex>
          </Col>
          <Col className="header-right">
            <NavMenuOnPc />
            <NavMenuOnMobile />
          </Col>
        </Row>
      </Header>
      <Content>
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </Content>
    </Layout>
  );
};
