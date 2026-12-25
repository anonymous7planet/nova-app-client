/**
 * 앱 전체를 감싸는 Provider 모음
 *
 * Provider: 아래 모든 컴포넌트가 함께 쓰는 객체를 넣어 두는 곳 (Spring 의 ApplicationContext 비유)
 * - SafeAreaProvider: 노치·홈 버튼 자리 크기
 * - QueryClientProvider: 서버 데이터 캐시
 * - ToastHost·DialogHost: 토스트, 경고창·확인창
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { ToastHost } from '@/shared/ui/toast/ToastHost';
import { createQueryClient } from './queryClient';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <ToastHost />
        <DialogHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
