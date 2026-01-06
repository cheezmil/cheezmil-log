import { create } from 'zustand';
import request from '@/apis/request';

export type HomePath = '/room-list' | '/log-list';

export interface UISettingsState {
  loaded: boolean;
  saving: boolean;
  defaultHomePath: HomePath;
  hideMPEvalPluginTip: boolean;
  load: () => Promise<void>;
  save: (
    patch: Partial<
      Pick<UISettingsState, 'defaultHomePath' | 'hideMPEvalPluginTip'>
    >,
  ) => Promise<void>;
}

function normalizeHomePath(v: unknown): HomePath {
  if (v === '/room-list' || v === '/log-list') return v;
  return '/room-list';
}

export const useUISettingsStore = create<UISettingsState>((set, get) => ({
  loaded: false,
  saving: false,
  defaultHomePath: '/room-list',
  hideMPEvalPluginTip: false,
  load: async () => {
    try {
      const res = await request.get<any>('/config/ui');
      const settings = Object(res?.data || {}).settings || res?.data || {};
      const home = Object(settings?.home || {});
      const miniProgram = Object(settings?.miniProgram || {});
      set({
        loaded: true,
        defaultHomePath: normalizeHomePath(home.defaultHomePath),
        hideMPEvalPluginTip: Boolean(miniProgram.hideMPEvalPluginTip),
      });
    } catch {
      set({ loaded: true });
    }
  },
  save: async (patch) => {
    const current = get();
    const next = {
      defaultHomePath: patch.defaultHomePath ?? current.defaultHomePath,
      hideMPEvalPluginTip: patch.hideMPEvalPluginTip ?? current.hideMPEvalPluginTip,
    };
    set({ saving: true });
    try {
      await request.put('/config/ui', {
        data: {
          settings: {
            home: { defaultHomePath: next.defaultHomePath },
            miniProgram: { hideMPEvalPluginTip: next.hideMPEvalPluginTip },
          },
        },
      });
      set({ ...next, saving: false });
    } finally {
      set({ saving: false });
    }
  },
}));
