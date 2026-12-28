import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootParams } from '@/navigation/types';
import { colors, FormField, PrimaryButton, StatusView } from '@/components/ui';
import { useBookingActions, useBookings, useSessions } from '@/hooks/useTutoring';
import { hasConflict, scheduleLabel } from '@/utils/sessions';
import { validateBooking } from '@/utils/validation';

export function BookSessionScreen({ route, navigation }: NativeStackScreenProps<RootParams, 'BookSession'>) {
  const sessions = useSessions();
  const bookings = useBookings();
  const { book } = useBookingActions();
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validateBooking(studentId, topic) : {};
  const session = sessions.data?.find(s => s.id === route.params.sessionId);
  const booked = sessions.data?.filter(s => bookings.data?.some(b => b.session_id === s.id)) ?? [];
  const conflict = session ? hasConflict(session, booked) : null;
  if (sessions.isPending || bookings.isPending) return <StatusView loading />;
  if (sessions.isError || bookings.isError) return <StatusView message="Unable to load booking details." onRetry={() => { void sessions.refetch(); void bookings.refetch(); }} />;
  if (!session) return <StatusView message="Session not found." />;
  function submit() {
    setSubmitted(true);
    const result = validateBooking(studentId, topic);
    if (result.studentId || result.topic || !session) return;
    if (booked.some(s => s.id === session.id)) { Alert.alert('Already booked', 'You already have a booking for this session.'); return; }
    book.mutate({ session_id: session.id, student_id: studentId.trim(), topic: topic.trim() }, {
      onSuccess: () => { navigation.goBack(); Alert.alert('Session booked', 'Your session is in My Bookings.'); },
      onError: () => Alert.alert('Could not book', 'This session may already be booked. Please try again.'),
    });
  }
  return <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>BOOK A SESSION</Text>
      <Text style={styles.title}>{session.subject}</Text>
      <Text style={styles.schedule}>{scheduleLabel(session)} · {session.room}</Text>
      {conflict ? <View style={styles.warning}><Text style={styles.warningText}>Schedule conflict</Text>
        <Text style={styles.warningBody}>You booked {conflict.subject} at {scheduleLabel(conflict)}.</Text></View> : null}
      <FormField label="Student ID" value={studentId} onChangeText={setStudentId} numeric error={errors.studentId} />
      <FormField label="Topic to study" value={topic} onChangeText={setTopic} error={errors.topic} />
      <PrimaryButton title={book.isPending ? 'Booking…' : conflict ? 'Book anyway' : 'Confirm booking'} disabled={book.isPending} onPress={submit} />
      <PrimaryButton title="Back" secondary onPress={() => navigation.goBack()} />
    </ScrollView>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { padding: 20, paddingBottom: 32, gap: 10 },
  eyebrow: { color: colors.teal, fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800' }, schedule: { color: colors.muted, marginBottom: 12, fontSize: 15 },
  warning: { backgroundColor: colors.warningBg, borderRadius: 12, padding: 14, marginBottom: 8, gap: 4 },
  warningText: { color: colors.warning, fontWeight: '800', fontSize: 16 }, warningBody: { color: colors.warning, lineHeight: 20 },
});
