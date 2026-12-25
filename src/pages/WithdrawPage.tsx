/** 회원 탈퇴 화면 (`/withdraw`) */
import { WithdrawForm } from '@/features/account';
import { Screen } from '@/shared/ui/Screen';

export default function WithdrawPage() {
  return (
    <Screen>
      <WithdrawForm />
    </Screen>
  );
}
