/**
 * 토스트(잠깐 떴다 사라지는 안내) 상태 (zustand)
 *
 * React 밖(오류 처리 코드 등)에서도 띄울 수 있다. 화면에는 `<ToastHost />` 가 한 번만 있으면 된다.
 *
 * @example
 * toast.success('저장했습니다.');
 * toast.error(error.message, { description: '문의 번호: abc' });
 */
import { create } from 'zustand';

/** 토스트가 떠 있는 시간 (ms) */
export const TOAST_DURATION_MS = 4000;

export interface ToastOptions {
  /** 작게 덧붙일 문구 (예: 문의 번호) */
  description?: string;
  /** 같은 id 의 토스트가 있으면 새로 띄우지 않고 바꾼다 (같은 안내가 여러 개 쌓이지 않게) */
  id?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ToastState {
  toasts: ToastItem[];
  show: (type: ToastItem['type'], message: string, options?: ToastOptions) => void;
  dismiss: (id: string) => void;
}

let nextId = 1;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (type, message, options) => {
    const id = options?.id ?? `toast-${nextId++}`;
    const item: ToastItem = { ...options, id, type, message };
    set(({ toasts }) => ({ toasts: [...toasts.filter((toast) => toast.id !== id), item] }));
    clearTimeout(timers.get(id));
    timers.set(
      id,
      setTimeout(() => get().dismiss(id), TOAST_DURATION_MS),
    );
  },
  dismiss: (id) => {
    clearTimeout(timers.get(id));
    timers.delete(id);
    set(({ toasts }) => ({ toasts: toasts.filter((toast) => toast.id !== id) }));
  },
}));

export const toast = {
  success: (message: string, options?: ToastOptions) =>
    useToastStore.getState().show('success', message, options),
  error: (message: string, options?: ToastOptions) =>
    useToastStore.getState().show('error', message, options),
};
