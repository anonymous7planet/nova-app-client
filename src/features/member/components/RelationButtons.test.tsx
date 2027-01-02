import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '@/test/render';
import { reply } from '@/test/msw/reply';
import { RelationButtons } from './RelationButtons';

describe('RelationButtons', () => {
  it('요청할 수 없다고 하면 친구 요청 버튼을 막는다', async () => {
    reply('get', '/api/member/v1/friends', []);
    reply('get', '/api/member/v1/friend-requests', []);
    await renderWithProviders(
      <RelationButtons
        userUuid="uuid-jiwoo"
        nickname="지우"
        mode="DATING"
        wasFriend={false}
        canRequest={false}
      />,
    );
    expect(await screen.findByRole('button', { name: '친구 요청' })).toBeDisabled();
  });
});
