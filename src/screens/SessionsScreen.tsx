import React, { useCallback, useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootParams } from '@/navigation/types';
import { categories, type FilterCategory, type TutorSession } from '@/types/tutoring';
import { colors, SessionCard, StatusView } from '@/components/ui';
import { useBookings, useSessions } from '@/hooks/useTutoring';
import { useFilterStore } from '@/store/preferences';
import { filterSessions, hasConflict } from '@/utils/sessions';

const choices: FilterCategory[] = ['All', ...categories];
export function SessionsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const query = useFilterStore(s => s.query);
  const category = useFilterStore(s => s.category);
  const setQuery = useFilterStore(s => s.setQuery);
  const setCategory = useFilterStore(s => s.setCategory);
  const clear = useFilterStore(s => s.clear);
  const sessions = useSessions();
  const bookings = useBookings();
  const all = useMemo(() => sessions.data ?? [], [sessions.data]);
  const booked = useMemo(() => all.filter(s => bookings.data?.some(b => b.session_id === s.id)), [all, bookings.data]);
  const filtered = useMemo(() => filterSessions(all, query, category), [all, query, category]);
  const open = useCallback((sessionId: number) => navigation.navigate('SessionDetails', { sessionId }), [navigation]);
  const renderItem = useCallback(({ item }: { item: TutorSession }) =>
    <SessionCard session={item} booked={booked.some(s => s.id === item.id)} conflict={!!hasConflict(item, booked)} onPress={open} />, [booked, open]);
  if (sessions.isPending || bookings.isPending) return <StatusView loading />;
  if (sessions.isError || bookings.isError) return <StatusView message="Sessions or bookings could not be loaded." onRetry={() => { void sessions.refetch(); void bookings.refetch(); }} />;
  return <FlatList style={styles.page} contentContainerStyle={styles.content}
    data={filtered} keyExtractor={item => String(item.id)} renderItem={renderItem}
    refreshing={sessions.isRefetching || bookings.isRefetching}
    onRefresh={() => { void sessions.refetch(); void bookings.refetch(); }}
    ListHeaderComponent={<View>
      <View style={styles.hero}>
        <View style={styles.orbit} />
        <Text style={styles.eyebrow}>CAMPUS LEARNING</Text>
        <Text style={styles.heroTitle}>Find your next session</Text>
        <Text style={styles.heroText}>Explore peer-led study sessions on campus.</Text>
      </View>
      <View style={styles.search}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput accessibilityLabel="Search sessions" placeholder="Search subject or tutor" placeholderTextColor={colors.muted}
          value={query} onChangeText={setQuery} style={styles.searchInput} />
      </View>
      <View style={styles.filterTitle}><Text style={styles.smallTitle}>Categories</Text>
        <Pressable onPress={clear} accessibilityRole="button"><Text style={styles.clear}>Clear</Text></Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {choices.map(c => <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: c === category }}
          onPress={() => setCategory(c)} style={[styles.chip, c === category && styles.activeChip]}>
          <Text style={[styles.chipText, c === category && styles.activeText]}>{c}</Text>
        </Pressable>)}
      </ScrollView>
      <View style={styles.results}><Text style={styles.heading}>Tutoring sessions</Text><Text style={styles.count}>{filtered.length} found</Text></View>
    </View>}
    ListEmptyComponent={<StatusView message="No sessions match your search." onRetry={clear} actionLabel="Clear filters" />} />;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { padding: 16, paddingBottom: 24 },
  hero: { backgroundColor: colors.navy, borderRadius: 20, padding: 20, overflow: 'hidden', marginBottom: 16 },
  orbit: { position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 25, borderColor: '#1B4056', right: -55, top: -55 },
  eyebrow: { color: '#83D9D9', fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  heroTitle: { color: colors.white, fontSize: 27, fontWeight: '800', marginTop: 8 },
  heroText: { color: '#C8DCE6', fontSize: 14, marginTop: 5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 12 },
  searchInput: { flex: 1, color: colors.ink, minHeight: 48, fontSize: 16 },
  filterTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 9 },
  smallTitle: { color: colors.ink, fontWeight: '700', fontSize: 15 }, clear: { color: colors.teal, fontWeight: '700' },
  chips: { gap: 8, paddingBottom: 3 }, chip: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 8 },
  activeChip: { backgroundColor: colors.teal, borderColor: colors.teal }, chipText: { color: colors.muted, fontWeight: '600' }, activeText: { color: colors.white },
  results: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  heading: { color: colors.ink, fontSize: 21, fontWeight: '800' }, count: { color: colors.muted, fontSize: 13 },
});
