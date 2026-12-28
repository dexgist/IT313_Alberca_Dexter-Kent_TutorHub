import { requireSupabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  const { data, error } = await requireSupabase().from('sessions').select('*').order('id');
  if (error) throw error;
  return data as TutorSession[];
}
