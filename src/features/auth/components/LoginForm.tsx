/**
 * 로그인 폼
 *
 * - react-hook-form: 입력값·오류 상태 관리 (Spring 의 `@ModelAttribute` + `BindingResult` 같은 역할)
 * - zod: 입력 규칙 정의 (Bean Validation 의 `@NotBlank`, `@Email` 같은 역할)
 * - 서버가 입력 오류(violations)를 보내면 해당 입력칸 아래에 보여 준다.
 * - 이메일 저장: 체크하고 로그인에 성공하면 이메일을 이 기기에 기억한다 (`model/savedEmail.ts`)
 *
 * 로그인에 성공하면 로그인 상태가 바뀌고, 화면 이동은 `src/app/_layout.tsx` 가 알아서 한다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { rules } from '@/shared/utils/validation';
import { useLogin } from '../hooks/useAuth';
import { savedEmail } from '../model/savedEmail';

const loginSchema = z.object({
  email: rules.email(),
  password: rules.required(),
  /** 이메일 저장 (서버로 보내지 않는다) */
  rememberEmail: z.boolean(),
});
type LoginFormValues = z.infer<typeof loginSchema>;

/** 로그인 칸 아래에 바로 보여 줄 오류 (확인 창 대신) */
const INLINE_ERROR_CODES = new Set<string>([
  ErrorCode.LOGIN_FAILED,
  ErrorCode.USER_WITHDRAWN,
  ErrorCode.ACCOUNT_LOCKED,
  ErrorCode.AUTH_USER_SUSPENDED,
  ErrorCode.USER_SUSPENDED_UNTIL,
]);

export function LoginForm() {
  const { t } = useTranslation('auth');
  const login = useLogin();
  // 저장된 이메일은 처음 그릴 때 한 번만 읽는다
  const [initialEmail] = useState(() => savedEmail.get());
  // 로그인 실패·탈퇴·잠김 안내 (서버 문구)
  const [loginError, setLoginError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: initialEmail ?? '',
      password: '',
      rememberEmail: initialEmail !== null,
    },
  });

  const onSubmit = handleSubmit(async ({ rememberEmail, ...request }) => {
    // mutate 의 onSuccess 콜백은 쓰지 않는다: 로그인되자마자 화면이 바뀌어 이 폼이 사라지면
    // 콜백이 불리지 않는다. mutateAsync 의 Promise 는 화면이 바뀌어도 끝까지 이어진다.
    setLoginError(null);
    try {
      await login.mutateAsync(request);
    } catch (error) {
      if (isNovaApiError(error) && INLINE_ERROR_CODES.has(error.code)) {
        setLoginError(error.message);
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
      return;
    }
    if (rememberEmail) savedEmail.save(request.email);
    else savedEmail.clear();
  });

  return (
    <View className="gap-4">
      <FormField label={t('login.email')} error={errors.email?.message} required>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, ...field } }) => (
            <Input
              {...field}
              onChangeText={onChange}
              accessibilityLabel={t('login.email')}
              keyboardType="email-address"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('password')}
              invalid={!!errors.email}
            />
          )}
        />
      </FormField>
      <FormField label={t('login.password')} error={errors.password?.message} required>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, ...field } }) => (
            <PasswordInput
              {...field}
              onChangeText={onChange}
              accessibilityLabel={t('login.password')}
              autoComplete="current-password"
              returnKeyType="done"
              onSubmitEditing={() => void onSubmit()}
              invalid={!!errors.password}
            />
          )}
        />
      </FormField>
      <Controller
        control={control}
        name="rememberEmail"
        render={({ field: { value, onChange } }) => (
          <Checkbox label={t('login.rememberEmail')} checked={value} onCheckedChange={onChange} />
        )}
      />
      {loginError && (
        <Text role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
          {loginError}
        </Text>
      )}
      <Button loading={login.isPending} onPress={() => void onSubmit()}>
        {login.isPending ? t('login.submitting') : t('login.submit')}
      </Button>
    </View>
  );
}
