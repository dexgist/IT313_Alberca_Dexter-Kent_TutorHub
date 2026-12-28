import { requireSupabase } from '@/services/supabase';

export const authRedirectUrl = 'tutorhub://auth/callback';
const handledCodes = new Set<string>();

export async function completeEmailConfirmation(url: string): Promise<void> {
  if (url.split(/[?#]/, 1)[0] !== authRedirectUrl) return;
  const params = new URL(url).searchParams;
  if (params.has('error') || params.has('error_code')) {
    throw new Error('This confirmation link could not be completed.');
  }
  const code = params.get('code');
  if (!code || handledCodes.has(code)) return;
  handledCodes.add(code);
  const { error } = await requireSupabase().auth.exchangeCodeForSession(code);
  if (error) throw new Error('Confirmation could not sign you in. Please log in with your email and password.');
}
