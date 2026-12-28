import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/sessions';

export async function pickProfilePhoto(camera: boolean): Promise<string | null> {
  if (camera) {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error(permission.canAskAgain ? 'Camera permission was denied.' : 'Camera permission is blocked. Enable it in Settings.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };
  const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  const source = new File(asset.uri);
  const target = new File(Paths.document, 'tutorhub-profile-' + Date.now() + (asset.uri.toLowerCase().endsWith('.png') ? '.png' : '.jpg'));
  source.copy(target);
  return target.uri;
}
export async function checkRoom(session: TutorSession): Promise<number> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new Error(permission.canAskAgain ? 'Location permission was denied.' : 'Location permission is blocked. Enable it in Settings.');
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return distanceM(position.coords.latitude, position.coords.longitude, session.lat, session.lng);
}

const reminderKey = (id: number) => 'tutorhub:reminder:v1:' + id;
export async function getReminder(id: number): Promise<string | null> {
  const stored = await AsyncStorage.getItem(reminderKey(id));
  if (!stored) return null;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (scheduled.some(item => item.identifier === stored)) return stored;
  await AsyncStorage.removeItem(reminderKey(id));
  return null;
}
export async function toggleReminder(session: TutorSession): Promise<boolean> {
  const existing = await getReminder(session.id);
  if (existing) {
    await Notifications.cancelScheduledNotificationAsync(existing);
    await AsyncStorage.removeItem(reminderKey(session.id));
    return false;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      // Expo re-exports this enum from its notification types.
      // eslint-disable-next-line import/namespace
      name: 'Session reminders', importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Notification permission was denied. You can enable it in Settings.');
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: 'TutorHub reminder', body: session.subject + ' · ' + session.room },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: 'reminders' },
  });
  await AsyncStorage.setItem(reminderKey(session.id), id);
  return true;
}
export async function clearReminder(id: number): Promise<void> {
  const existing = await getReminder(id);
  if (existing) await Notifications.cancelScheduledNotificationAsync(existing);
  await AsyncStorage.removeItem(reminderKey(id));
}
