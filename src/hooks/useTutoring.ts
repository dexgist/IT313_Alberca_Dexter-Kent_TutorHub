import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchSessions } from '@/services/sessionsApi';
import { createBooking, fetchBookings, markCheckedIn, removeBooking } from '@/services/bookingsApi';
import { useAuth } from '@/context/AuthContext';

export const sessionKey = ['sessions'] as const;
export const bookingKey = ['bookings'] as const;
export function useSessions() {
  return useQuery({ queryKey: sessionKey, queryFn: fetchSessions, staleTime: 300000 });
}
export function useBookings() {
  const { session } = useAuth();
  return useQuery({ queryKey: [...bookingKey, session?.user.id], queryFn: fetchBookings, staleTime: 30000, enabled: !!session });
}
export function useBookingActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: bookingKey });
  const book = useMutation({ mutationFn: createBooking, onSuccess: refresh });
  const cancel = useMutation({ mutationFn: removeBooking, onSuccess: refresh });
  const checkIn = useMutation({ mutationFn: markCheckedIn, onSuccess: refresh });
  return { book, cancel, checkIn };
}
