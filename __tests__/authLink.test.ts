import { completeEmailConfirmation } from '@/services/authLink';
import { requireSupabase } from '@/services/supabase';

jest.mock('@/services/supabase', () => ({ requireSupabase: jest.fn() }));

test('ignores unrelated links and exchanges a confirmation code once', async () => {
  const exchangeCodeForSession = jest.fn().mockResolvedValue({ error: null });
  jest.mocked(requireSupabase).mockReturnValue({
    auth: { exchangeCodeForSession },
  } as unknown as ReturnType<typeof requireSupabase>);
  await completeEmailConfirmation('https://example.com/?code=other');
  await completeEmailConfirmation('tutorhub://auth/callback?code=test-code');
  await completeEmailConfirmation('tutorhub://auth/callback?code=test-code');
  expect(exchangeCodeForSession).toHaveBeenCalledTimes(1);
  expect(exchangeCodeForSession).toHaveBeenCalledWith('test-code');
});
test('reports an expired confirmation link', async () => {
  await expect(completeEmailConfirmation('tutorhub://auth/callback?error_code=otp_expired')).rejects.toThrow();
});
