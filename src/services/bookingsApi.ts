import { requireSupabase } from '@/services/supabase';
import type { Booking } from '@/types/tutoring';

export async function fetchBookings(): Promise<Booking[]> {
  // Row Level Security limits this query to the signed-in user's rows.
  const { data, error } = await requireSupabase().from('bookings').select('*').order('created_at');
  if (error) throw error;
  return data as Booking[];
}
export async function createBooking(input: Pick<Booking, 'session_id' | 'student_id' | 'topic'>) {
  // user_id is supplied by the database default auth.uid().
  const { error } = await requireSupabase().from('bookings').insert(input);
  if (error?.code === '23505') throw new Error('Already booked');
  if (error) throw error;
}
export async function removeBooking(id: number) {
  const { error } = await requireSupabase().from('bookings').delete().eq('id', id);
  if (error) throw error;
}
export async function markCheckedIn(id: number) {
  const { error } = await requireSupabase().from('bookings').update({ checked_in: true }).eq('id', id);
  if (error) throw error;
}
