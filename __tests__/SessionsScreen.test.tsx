import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { fetchSessions } from '@/services/sessionsApi';
import { fetchBookings } from '@/services/bookingsApi';
import { sessions } from './fixtures/sessions';
import { useFilterStore } from '@/store/preferences';

jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('@/services/sessionsApi', () => ({ fetchSessions: jest.fn() }));
jest.mock('@/services/bookingsApi', () => ({ fetchBookings: jest.fn() }));
jest.mock('@/context/AuthContext', () => ({ useAuth: () => ({ session: { user: { id: 'test-user' } } }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

test('shows sessions and a retry view when the service fails', async () => {
  jest.mocked(fetchSessions).mockResolvedValue(sessions);
  jest.mocked(fetchBookings).mockResolvedValue([]);
  useFilterStore.getState().clear();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const view = await render(<QueryClientProvider client={client}><SessionsScreen /></QueryClientProvider>);
  await waitFor(() => expect(view.getByText('Data Structures')).toBeTruthy());
  jest.mocked(fetchSessions).mockRejectedValue(new Error('Offline'));
  await view.unmount();
  client.clear();
  const errorView = await render(<QueryClientProvider client={client}><SessionsScreen /></QueryClientProvider>);
  await waitFor(() => expect(errorView.getByText('Sessions or bookings could not be loaded.')).toBeTruthy());
  expect(errorView.getByText('Try again')).toBeTruthy();
  await errorView.unmount();
  client.clear();
}, 60000);
