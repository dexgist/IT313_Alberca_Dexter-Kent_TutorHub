import React, { useLayoutEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootParams } from '@/navigation/types';
import { colors, PrimaryButton, StatusView } from '@/components/ui';
import { useBookingActions, useBookings, useSessions } from '@/hooks/useTutoring';
import { checkRoom, clearReminder, getReminder, toggleReminder } from '@/services/device';
import { scheduleLabel } from '@/utils/sessions';

export function showDeviceError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Please try again.';
  Alert.alert('Device feature', message, message.includes('blocked') || message.includes('Settings')
    ? [{ text: 'Cancel', style: 'cancel' }, { text: 'Open Settings', onPress: () => { void Linking.openSettings(); } }]
    : [{ text: 'OK' }]);
}
export function SessionDetailsScreen({ route, navigation }: NativeStackScreenProps<RootParams, 'SessionDetails'>) {
  const sessions = useSessions();
  const bookings = useBookings();
  const actions = useBookingActions();
  const session = sessions.data?.find(s => s.id === route.params.sessionId);
  const booking = bookings.data?.find(b => b.session_id === route.params.sessionId);
  const [busy, setBusy] = useState(false);
  const [reminder, setReminder] = useState(false);
  useLayoutEffect(() => { navigation.setOptions({ title: session?.subject ?? 'Session details' }); }, [navigation, session?.subject]);
  React.useEffect(() => {
    let active = true;
    const update = () => { void getReminder(route.params.sessionId).then(id => { if (active) setReminder(!!id); }).catch(() => undefined); };
    update();
    const subscription = Notifications.addNotificationReceivedListener(update);
    return () => { active = false; subscription.remove(); };
  }, [route.params.sessionId]);
  if (sessions.isPending || bookings.isPending) return <StatusView loading />;
  if (sessions.isError || bookings.isError) return <StatusView message="Unable to load session." onRetry={() => { void sessions.refetch(); void bookings.refetch(); }} />;
  if (!session) return <StatusView message="Session not found." />;
  async function checkIn() {
    if (!session || !booking) return;
    setBusy(true);
    try {
      const meters = await checkRoom(session);
      if (meters > 200) Alert.alert('Too far from the room', 'You are ' + Math.round(meters) + ' m away. Move within 200 m to check in.');
      else { await actions.checkIn.mutateAsync(booking.id); Alert.alert('Checked in', 'Your attendance has been recorded.'); }
    } catch (error) { showDeviceError(error); } finally { setBusy(false); }
  }
  async function remind() {
    if (!session) return;
    setBusy(true);
    try { const next = await toggleReminder(session); setReminder(next); Alert.alert(next ? 'Reminder set' : 'Reminder canceled', next ? 'A test notification will arrive in 10 seconds.' : 'The scheduled notification was canceled.'); }
    catch (error) { showDeviceError(error); } finally { setBusy(false); }
  }
  function cancel() {
    if (!booking || !session) return;
    Alert.alert('Cancel booking?', 'Remove your booking for ' + session.subject + '?', [
      { text: 'Keep booking', style: 'cancel' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => {
        void actions.cancel.mutateAsync(booking.id).then(() => clearReminder(session.id)).then(() => setReminder(false)).catch(() => Alert.alert('Could not finish', 'Please refresh and try again.'));
      } },
    ]);
  }
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.banner}>
      <Text style={styles.eyebrow}>{session.category.toUpperCase()} SESSION</Text>
      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.sub}>Led by {session.tutor}</Text>
    </View>
    <View style={styles.panel}>
      <Text style={styles.heading}>Session details</Text>
      <View style={styles.row}><Ionicons name="time-outline" color={colors.teal} size={21} /><Text style={styles.line}>{scheduleLabel(session)}</Text></View>
      <View style={styles.row}><Ionicons name="location-outline" color={colors.teal} size={21} /><Text style={styles.line}>{session.room}</Text></View>
      <View style={styles.row}><Ionicons name="people-outline" color={colors.teal} size={21} /><Text style={styles.line}>{session.seats} seats</Text></View>
      <Text style={styles.description}>{session.description}</Text>
    </View>
    {booking ? <View style={styles.panel}>
      <Text style={styles.heading}>{booking.checked_in ? 'Checked in' : 'Your booking'}</Text>
      <Text style={styles.description}>Topic: {booking.topic}</Text>
      {!booking.checked_in ? <PrimaryButton title="Check in" disabled={busy} onPress={() => { void checkIn(); }} /> : null}
      <PrimaryButton title={reminder ? 'Cancel reminder' : 'Remind me'} secondary disabled={busy} onPress={() => { void remind(); }} />
      <PrimaryButton title="Cancel booking" secondary disabled={actions.cancel.isPending} onPress={cancel} />
    </View> : <PrimaryButton title="Book this session" onPress={() => navigation.navigate('BookSession', { sessionId: session.id })} />}
  </ScrollView>;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { padding: 16, gap: 14, paddingBottom: 30 },
  banner: { backgroundColor: colors.navy, borderRadius: 20, padding: 22 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 2, color: '#83D9D9' },
  title: { fontSize: 29, fontWeight: '800', color: colors.white, marginTop: 9 },
  sub: { color: '#C8DCE6', fontSize: 15, marginTop: 6 },
  panel: { padding: 18, borderRadius: 16, backgroundColor: colors.white, gap: 12, borderWidth: 1, borderColor: colors.line },
  heading: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 }, line: { color: colors.ink, flex: 1, fontSize: 16 },
  description: { color: colors.muted, lineHeight: 22, fontSize: 15 },
});
