/**
 * 화면 테마 상태 (이 기기에 저장)
 *
 * @example
 * const mode = useThemeStore((s) => s.mode);
 * useThemeStore.getState().setMode('dark');
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { keyValueStorage, STORAGE_PREFIX } from '@/shared/storage';

/** 밝게 / 어둡게 / 기기 설정 따르기 */
export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];

/** 값이 테마 모드인지 (저장 값이 깨졌을 때 대비) */
export function isThemeMode(value: unknown): value is ThemeMode {
  return THEME_MODES.includes(value as ThemeMode);
}

interface ThemeState {
  /** 처음에는 기기 설정을 따른다 */
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => set({ mode }),
    }),
    {
      name: `${STORAGE_PREFIX}settings.theme`,
      storage: createJSONStorage(() => keyValueStorage),
      partialize: ({ mode }) => ({ mode }),
      merge: (persisted, current) => {
        const mode = (persisted as { mode?: unknown } | undefined)?.mode;
        return { ...current, mode: isThemeMode(mode) ? mode : current.mode };
      },
    },
  ),
);
