import { createBooking, fetchBookings, markCheckedIn, removeBooking } from '@/services/bookingsApi';
import { requireSupabase } from '@/services/supabase';

jest.mock('@/services/supabase', () => ({ requireSupabase: jest.fn() }));

test('reads bookings without a client-side user filter', async () => {
  const order = jest.fn().mockResolvedValue({ data: [], error: null });
  const select = jest.fn().mockReturnValue({ order });
  const from = jest.fn().mockReturnValue({ select });
  jest.mocked(requireSupabase).mockReturnValue({ from } as unknown as ReturnType<typeof requireSupabase>);
  await expect(fetchBookings()).resolves.toEqual([]);
  expect(from).toHaveBeenCalledWith('bookings');
  expect(select).toHaveBeenCalledWith('*');
  expect(order).toHaveBeenCalledWith('created_at');
});
test('reports duplicate bookings without exposing the database error', async () => {
  const insert = jest.fn().mockResolvedValue({ error: { code: '23505' } });
  const from = jest.fn().mockReturnValue({ insert });
  jest.mocked(requireSupabase).mockReturnValue({ from } as unknown as ReturnType<typeof requireSupabase>);
  const input = { session_id: 1, student_id: '1234567890', topic: 'Trees and queues' };
  await expect(createBooking(input)).rejects.toThrow('Already booked');
  expect(insert).toHaveBeenCalledWith(input);
});
test('cancels and checks in by booking ID', async () => {
  const eq = jest.fn().mockResolvedValue({ error: null });
  const update = jest.fn().mockReturnValue({ eq });
  const del = jest.fn().mockReturnValue({ eq });
  const from = jest.fn().mockReturnValue({ update, delete: del });
  jest.mocked(requireSupabase).mockReturnValue({ from } as unknown as ReturnType<typeof requireSupabase>);
  await removeBooking(4);
  await markCheckedIn(4);
  expect(update).toHaveBeenCalledWith({ checked_in: true });
  expect(eq).toHaveBeenCalledWith('id', 4);
});
