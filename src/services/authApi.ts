import { requireSupabase } from '@/services/supabase';
import { authRedirectUrl } from '@/services/authLink';

export async function logIn(email: string, password: string) {
  const { error } = await requireSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function register(email: string, password: string) {
  const { data, error } = await requireSupabase().auth.signUp({
    email, password, options: { emailRedirectTo: authRedirectUrl },
  });
  if (error) throw error;
  return Boolean(data.session);
}
export async function logOut() {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw error;
}
