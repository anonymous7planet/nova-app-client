import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { signInWithResponse, useAuthStore } from '@/features/auth';
import { myInfoKeys, type MyInfo } from '@/features/profile';
import { MEMBER_MODES, toYesNo, type MemberMode } from '@/shared/api/codes';
import { refreshRelations } from '@/shared/api/queryKeys';
import { tokenStore } from '@/shared/auth/tokenStore';
import { accountApi } from '../api/accountApi';
import { countPreference } from '../model/preference';
import type { PasswordChangeFormValues, WithdrawFormValues } from '../model/schema';
import type { ModeChangeRequest, Preference, ServiceMode } from '../model/types';

/** 비밀번호 변경. 서버가 새 토큰을 주므로 이 기기는 로그인이 이어진다 */
export function useChangePassword() {
  return useMutation({
    mutationFn: (values: PasswordChangeFormValues) => accountApi.changePassword(values),
    onSuccess: signInWithResponse,
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 선택 약관(위치기반·마케팅) 동의 변경. 성공하면 내 정보 캐시의 동의 상태를 바꾼다 */
export function useUpdateAgreements() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: { isLocationAgreed: boolean; isMarketingAgreed: boolean }) =>
      accountApi.updateAgreements({
        isLocationAgreed: toYesNo(values.isLocationAgreed),
        isMarketingAgreed: toYesNo(values.isMarketingAgreed),
      }),
    onSuccess: (agreements) => {
      queryClient.setQueryData<MyInfo>(myInfoKeys.me, (info) =>
        info ? { ...info, account: { ...info.account, agreements } } : info,
      );
    },
  });
}

/** 탈퇴. 성공하면 이 기기의 로그인 정보와 캐시를 모두 지운다 */
export function useWithdraw() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: WithdrawFormValues) =>
      accountApi.withdraw({ password: values.password, reason: values.reason.trim() || null }),
    onSuccess: () => {
      tokenStore.clear();
      useAuthStore.getState().signOut();
      queryClient.clear();
    },
    meta: { skipGlobalErrorHandler: true },
  });
}

export const accountKeys = {
  modes: ['account', 'modes'] as const,
  preference: ['account', 'preference'] as const,
  preferenceCount: ['account', 'preference-count'] as const,
  approval: ['account', 'approval'] as const,
  sanctions: ['account', 'sanctions'] as const,
};

export function useModes() {
  return useQuery({ queryKey: accountKeys.modes, queryFn: accountApi.getModes });
}

/** 켜 둔 모드. 확인하는 중이면 undefined, 확인에 실패하면 모두 켠 것으로 보고 서버 응답을 따른다 */
export function useEnabledModes(): readonly MemberMode[] | undefined {
  const { data, isError } = useModes();
  if (!data) return isError ? MEMBER_MODES : undefined;
  return MEMBER_MODES.filter((mode) =>
    mode === 'FRIEND' ? data.friendEnabled : data.datingEnabled,
  );
}

export function useChangeMode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mode, ...request }: ModeChangeRequest & { mode: MemberMode }) =>
      accountApi.changeMode(mode, request),
    onSuccess: (modes) => {
      queryClient.setQueryData(accountKeys.modes, modes);
      // 켜거나 끄면 오늘의 소개가 바로 달라진다
      void refreshRelations(queryClient);
    },
    // 필수 항목이 모자라거나 다른 기기에서 바꿔 거절됐을 수 있다. 지금 상태를 다시 받는다
    onError: () => queryClient.invalidateQueries({ queryKey: accountKeys.modes }),
  });
}

/** 이상형. 수정 폼의 처음 값이라 열 때마다 새로 받는다 */
export function usePreference() {
  return useQuery({
    queryKey: accountKeys.preference,
    queryFn: accountApi.getPreference,
    gcTime: 0,
    staleTime: Infinity,
  });
}

/** 정해 둔 이상형 조건의 수. 수정 폼의 처음 값과 섞이지 않게 따로 받는다 */
export function usePreferenceCount(service: ServiceMode | null) {
  return useQuery({
    queryKey: accountKeys.preferenceCount,
    queryFn: accountApi.getPreference,
    select: (preference) => countPreference(preference, service),
    // 메뉴의 부가 정보라 실패해도 오류창을 띄우지 않는다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 저장한 이상형을 수정 폼과 조건 수에 함께 넣는다 */
function useSetPreference() {
  const queryClient = useQueryClient();
  return (saved: Preference) => {
    queryClient.setQueryData(accountKeys.preference, saved);
    queryClient.setQueryData(accountKeys.preferenceCount, saved);
  };
}

/** 이상형 묶음 하나 저장 */
export function usePatchPreference() {
  return useMutation({
    mutationFn: accountApi.patchPreference,
    onSuccess: useSetPreference(),
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useApproval() {
  return useQuery({ queryKey: accountKeys.approval, queryFn: accountApi.getApproval });
}

/** 승인된 회원인지. 확인에 실패하면 true 로 두고 서버 판단에 맡긴다 */
export function useIsApproved(): boolean {
  const { data, isError } = useApproval();
  return data ? data.approval === 'APPROVED' : isError;
}

export function useRequestApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountApi.requestApproval,
    onSettled: () => queryClient.invalidateQueries({ queryKey: accountKeys.approval }),
  });
}

export function useAppealApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountApi.appealApproval,
    onSettled: () => queryClient.invalidateQueries({ queryKey: accountKeys.approval }),
  });
}

const datingApplicationKey = ['account', 'datingApplication'] as const;

export function useDatingApplication(enabled: boolean) {
  return useQuery({
    queryKey: datingApplicationKey,
    queryFn: accountApi.getDatingApplication,
    enabled,
  });
}

/** 맞선 신청 상태. 서류·보증금 기능이 생길 때까지 앱에서 신청은 받지 않는다 */
export function useMatchApplication(enabled: boolean) {
  return useQuery({
    queryKey: ['account', 'matchApplication'],
    queryFn: accountApi.getMatchApplication,
    enabled,
  });
}

function useDatingApplicationMutation<T>(mutationFn: (value: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: datingApplicationKey }),
  });
}

/** 소개팅 신청. 소개팅·맞선을 둘 다 고를 수 있는 나이면 소개팅을 먼저 골라 둔다 */
export function useRequestDating(canChoose: boolean) {
  return useDatingApplicationMutation(async () => {
    if (canChoose) await accountApi.putServiceMode('DATE');
    await accountApi.requestDatingApplication();
  });
}

export function useCancelDating() {
  return useDatingApplicationMutation(accountApi.cancelDatingApplication);
}

export function useAppealDating() {
  return useDatingApplicationMutation(accountApi.appealDatingApplication);
}

export function useSanctions() {
  return useQuery({ queryKey: accountKeys.sanctions, queryFn: accountApi.getSanctions });
}
