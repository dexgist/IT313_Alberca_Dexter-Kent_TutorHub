import React, { memo } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TutorSession } from '@/types/tutoring';
import { scheduleLabel } from '@/utils/sessions';

export const colors = {
  navy: '#10283F', ink: '#18354D', muted: '#516779', teal: '#087F8C',
  background: '#F2F6F8', white: '#FFFFFF', line: '#DCE5EA', pale: '#E3F3F3',
  warning: '#885400', warningBg: '#FFF1D5', danger: '#A32937',
};
export function PrimaryButton({ title, onPress, disabled = false, secondary = false }: {
  title: string; onPress: () => void; disabled?: boolean; secondary?: boolean;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, (pressed || disabled) && styles.dim]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>
  </Pressable>;
}
export function FormField({ label, value, onChangeText, error, numeric = false, secure = false, email = false }: {
  label: string; value: string; onChangeText: (text: string) => void; error?: string; numeric?: boolean; secure?: boolean; email?: boolean;
}) {
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText}
      keyboardType={numeric ? 'number-pad' : email ? 'email-address' : 'default'} secureTextEntry={secure}
      autoCapitalize={email || secure ? 'none' : 'sentences'} autoCorrect={!email && !secure}
      placeholderTextColor={colors.muted}
      style={[styles.input, !!error && styles.inputError]} />
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
  </View>;
}
export function StatusView({ loading, message, onRetry, actionLabel = 'Try again' }: { loading?: boolean; message?: string; onRetry?: () => void; actionLabel?: string }) {
  return <View style={styles.status}>
    {loading ? <ActivityIndicator color={colors.teal} size="large" /> : <Ionicons name="information-circle-outline" size={32} color={colors.muted} />}
    <Text style={styles.statusText}>{loading ? 'Loading TutorHub…' : message}</Text>
    {onRetry ? <PrimaryButton title={actionLabel} onPress={onRetry} secondary /> : null}
  </View>;
}
export const SessionCard = memo(function SessionCard({ session: s, booked, conflict, onPress }: {
  session: TutorSession; booked: boolean; conflict: boolean; onPress: (id: number) => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={s.subject + ', ' + scheduleLabel(s)}
    onPress={() => onPress(s.id)} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
    <View style={styles.cardTop}>
      <View style={[styles.avatar, { backgroundColor: s.color }]}><Text style={styles.initial}>{s.subject.charAt(0)}</Text></View>
      <View style={styles.cardTitleArea}>
        <Text style={styles.cardTitle}>{s.subject}</Text>
        <Text style={styles.tutor}>{s.tutor}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </View>
    <View style={styles.tags}>
      <Text style={styles.tag}>{s.category}</Text>
      {booked ? <Text style={styles.tag}>Booked</Text> : null}
      {conflict ? <Text style={styles.warnTag}>Conflict</Text> : null}
    </View>
    <View style={styles.schedule}><Ionicons name="time-outline" color={colors.teal} size={17} /><Text style={styles.scheduleText}>{scheduleLabel(s)}</Text></View>
    <Text numberOfLines={2} style={styles.description}>{s.description}</Text>
  </Pressable>;
});
const styles = StyleSheet.create({
  button: { backgroundColor: colors.teal, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  secondary: { backgroundColor: colors.pale }, secondaryText: { color: colors.teal },
  dim: { opacity: 0.65 },
  field: { marginBottom: 18, gap: 7 }, label: { fontSize: 15, fontWeight: '700', color: colors.ink },
  input: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, borderRadius: 10, color: colors.ink, padding: 13, fontSize: 16 },
  inputError: { borderColor: colors.danger }, error: { color: colors.danger, fontSize: 13 },
  status: { padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 },
  statusText: { color: colors.muted, textAlign: 'center', fontSize: 15 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.line,
    ...Platform.select({ android: { elevation: 2 }, ios: { shadowColor: '#10283F', shadowOpacity: 0.08, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }, default: {} }) },
  cardPressed: { opacity: 0.82 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  initial: { color: colors.white, fontSize: 22, fontWeight: '800' },
  cardTitleArea: { flex: 1 }, cardTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  tutor: { color: colors.muted, fontSize: 13, marginTop: 3 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  tag: { color: colors.teal, backgroundColor: colors.pale, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, fontSize: 12, fontWeight: '700' },
  warnTag: { color: colors.warning, backgroundColor: colors.warningBg, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, fontSize: 12, fontWeight: '700' },
  schedule: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  scheduleText: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 7 },
});
