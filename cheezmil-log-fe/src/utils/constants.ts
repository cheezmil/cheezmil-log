export const isClient = typeof window !== 'undefined';
export const isDoc = import.meta.env.MODE === 'doc';

export const deployPath = isDoc
  ? `<your-cheezmillog-host>`
  : window.DEPLOY_BASE_PATH;
export const deployUrl = isDoc
  ? `https://<your-cheezmillog-host>`
  : `${location.protocol}//${window.DEPLOY_BASE_PATH}`;
