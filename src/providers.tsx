import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RootNavigator } from '@/navigation/RootNavigator';
import { AuthProvider } from '@/context/AuthContext';
const client = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});
export function TutorHubProviders() {
  return <SafeAreaProvider><ErrorBoundary><QueryClientProvider client={client}>
    <AuthProvider><RootNavigator /></AuthProvider>
  </QueryClientProvider></ErrorBoundary></SafeAreaProvider>;
}
