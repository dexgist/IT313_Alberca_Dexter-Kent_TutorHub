import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, PrimaryButton } from '@/components/ui';
import { useProfileStore } from '@/store/preferences';
import { pickProfilePhoto } from '@/services/device';
import { showDeviceError } from '@/screens/SessionDetailsScreen';
import { useAuth } from '@/context/AuthContext';
import { logOut } from '@/services/authApi';

export function ProfileScreen() {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const photo = useProfileStore(s => s.photos[userId] ?? null);
  const setPhoto = useProfileStore(s => s.setPhoto);
  const [busy, setBusy] = useState(false);
  async function choose(camera: boolean) {
    setBusy(true);
    try {
      const uri = await pickProfilePhoto(camera);
      if (uri) setPhoto(userId, uri);
    } catch (error) { showDeviceError(error); }
    finally { setBusy(false); }
  }
  async function signOut() {
    setBusy(true);
    try { await logOut(); }
    catch { Alert.alert('Could not log out', 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.panel}>
      <View style={styles.avatar}>
        {photo ? <Image source={{ uri: photo }} style={styles.image} /> : <Ionicons name="person-outline" size={42} color={colors.teal} />}
      </View>
      <Text style={styles.title}>Your profile</Text>
      <Text style={styles.description}>{session?.user.email}</Text>
      <Text style={styles.description}>Add a photo to personalize your TutorHub experience.</Text>
      <PrimaryButton title="Choose photo" disabled={busy} onPress={() => { void choose(false); }} />
      <PrimaryButton title="Take photo" secondary disabled={busy} onPress={() => { void choose(true); }} />
      {photo ? <PrimaryButton title="Remove photo" secondary onPress={() => setPhoto(userId, null)} /> : null}
      <PrimaryButton title="Log out" secondary disabled={busy} onPress={() => { void signOut(); }} />
    </View>
    <Text style={styles.note}>Your photo is stored on this device. Your bookings are saved to your Supabase account.</Text>
  </ScrollView>;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { padding: 16, gap: 14 },
  panel: { backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 20, padding: 22, gap: 13 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.pale, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  image: { width: '100%', height: '100%' },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', textAlign: 'center' },
  description: { color: colors.muted, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 19, paddingHorizontal: 4 },
});
