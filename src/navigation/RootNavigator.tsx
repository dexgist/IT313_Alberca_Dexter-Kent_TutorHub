import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { RootParams, TabParams } from '@/navigation/types';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { colors, StatusView } from '@/components/ui';
import { useBookings } from '@/hooks/useTutoring';
import { useFilterStore, useProfileStore } from '@/store/preferences';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/services/supabase';
import { AuthStack } from '@/navigation/AuthStack';

const Stack = createNativeStackNavigator<RootParams>();
const Tabs = createBottomTabNavigator<TabParams>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.teal, background: colors.background, card: colors.navy, text: colors.ink } };
function AppTabs() {
  const bookings = useBookings();
  const count = bookings.data?.length ?? 0;
  return <Tabs.Navigator screenOptions={({ route }) => ({
    headerStyle: { backgroundColor: colors.navy }, headerTintColor: colors.white,
    headerTitleStyle: { fontWeight: '700' }, tabBarActiveTintColor: colors.teal,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { backgroundColor: colors.white },
    tabBarIcon: ({ color, size, focused }) => {
      const name = route.name === 'Sessions' ? (focused ? 'compass' : 'compass-outline') :
        route.name === 'My Bookings' ? (focused ? 'calendar' : 'calendar-outline') :
          (focused ? 'person-circle' : 'person-circle-outline');
      return <Ionicons name={name} size={size} color={color} />;
    },
  })}>
    <Tabs.Screen name="Sessions" component={SessionsScreen} options={{ title: 'TutorHub', tabBarLabel: 'Sessions' }} />
    <Tabs.Screen name="My Bookings" component={MyBookingsScreen} options={{ tabBarBadge: count || undefined }} />
    <Tabs.Screen name="Profile" component={ProfileScreen} />
  </Tabs.Navigator>;
}
export function RootNavigator() {
  const { session, loading } = useAuth();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    void Promise.allSettled([useFilterStore.persist.rehydrate(), useProfileStore.persist.rehydrate()])
      .then(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);
  if (!ready || loading) return <StatusView loading />;
  if (!isSupabaseConfigured) return <StatusView message="Supabase is not configured. Add your project URL and public key to .env, then restart TutorHub." />;
  return <NavigationContainer theme={theme}>
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.navy }, headerTintColor: colors.white, contentStyle: { backgroundColor: colors.background } }}>
      {!session ? <Stack.Screen name="Auth" component={AuthStack} options={{ headerShown: false }} /> : <>
      <Stack.Screen name="Main" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} options={{ title: 'Session details' }} />
      <Stack.Screen name="BookSession" component={BookSessionScreen} options={{ title: 'Book session', presentation: 'modal' }} />
      </>}
    </Stack.Navigator>
  </NavigationContainer>;
}
