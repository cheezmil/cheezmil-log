import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useUISettingsStore } from '@/store/ui-settings';

export const HomeRedirect = () => {
  const { loaded, defaultHomePath, load } = useUISettingsStore();
  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  const to = loaded ? defaultHomePath : '/room-list';
  return <Navigate to={to} replace />;
};
