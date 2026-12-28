import React, { useCallback, useMemo } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootParams } from '@/navigation/types';
import type { TutorSession } from '@/types/tutoring';
import { colors, SessionCard, StatusView } from '@/components/ui';
import { useBookings, useSessions } from '@/hooks/useTutoring';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayNames: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
export function MyBookingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const sessions = useSessions();
  const bookings = useBookings();
  const sections = useMemo(() => days.map(day => ({
    title: dayNames[day] ?? day,
    data: (sessions.data ?? []).filter(s => s.day === day && bookings.data?.some(b => b.session_id === s.id))
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
  })).filter(s => s.data.length > 0), [sessions.data, bookings.data]);
  const open = useCallback((sessionId: number) => navigation.navigate('SessionDetails', { sessionId }), [navigation]);
  if (sessions.isPending || bookings.isPending) return <StatusView loading />;
  if (sessions.isError || bookings.isError) return <StatusView message="Unable to load bookings." onRetry={() => { void sessions.refetch(); void bookings.refetch(); }} />;
  return <SectionList<TutorSession, { title: string }> style={styles.page} contentContainerStyle={styles.content}
    sections={sections} keyExtractor={item => String(item.id)}
    ListHeaderComponent={<Text style={styles.title}>Your study schedule</Text>}
    ListEmptyComponent={<StatusView message="No bookings yet. Explore Sessions to find a study group." />}
    renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
    renderItem={({ item }) => <SessionCard session={item} booked conflict={false} onPress={open} />}
    refreshing={sessions.isRefetching || bookings.isRefetching}
    onRefresh={() => { void sessions.refetch(); void bookings.refetch(); }} />;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { padding: 16, paddingBottom: 24 },
  title: { color: colors.ink, fontWeight: '800', fontSize: 25, marginBottom: 12 },
  section: { color: colors.teal, fontWeight: '800', fontSize: 16, backgroundColor: colors.background, paddingVertical: 9 },
});
