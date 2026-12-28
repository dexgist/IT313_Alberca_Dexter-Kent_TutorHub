import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthParams } from '@/navigation/types';
import { colors, FormField, PrimaryButton } from '@/components/ui';
import { logIn, register } from '@/services/authApi';
import { validateAuth } from '@/utils/authValidation';

function AuthForm({ registering, switchScreen }: { registering: boolean; switchScreen: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const errors = validateAuth(email, password, registering ? confirm : undefined);
  async function submit() {
    setSubmitted(true);
    setMessage('');
    const result = validateAuth(email, password, registering ? confirm : undefined);
    if (Object.values(result).some(Boolean)) return;
    setBusy(true);
    try {
      if (registering) {
        const signedIn = await register(email.trim(), password);
        if (!signedIn) setMessage('Check your email to confirm your account, then log in.');
      } else await logIn(email.trim(), password);
    } catch {
      setMessage(registering ? 'Could not register. Check your details or try another email.' : 'Could not log in. Check your email and password, then try again.');
    } finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.banner}><Text style={styles.brand}>TUTORHUB</Text>
        <Text style={styles.title}>{registering ? 'Create an account' : 'Welcome back'}</Text>
        <Text style={styles.subtitle}>Sign in to manage your campus tutoring sessions.</Text></View>
      <View style={styles.panel}>
        <FormField label="Email" value={email} onChangeText={setEmail} email error={submitted ? errors.email : undefined} />
        <FormField label="Password" value={password} onChangeText={setPassword} secure error={submitted ? errors.password : undefined} />
        {registering ? <FormField label="Confirm password" value={confirm} onChangeText={setConfirm} secure error={submitted ? errors.confirm : undefined} /> : null}
        {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
        <PrimaryButton title={busy ? 'Please wait…' : registering ? 'Register' : 'Log in'} disabled={busy} onPress={() => { void submit(); }} />
        <PrimaryButton title={registering ? 'Back to login' : 'Create an account'} secondary disabled={busy} onPress={switchScreen} />
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}
export function LoginScreen({ navigation }: NativeStackScreenProps<AuthParams, 'Login'>) {
  return <AuthForm registering={false} switchScreen={() => navigation.navigate('Register')} />;
}
export function RegisterScreen({ navigation }: NativeStackScreenProps<AuthParams, 'Register'>) {
  return <AuthForm registering switchScreen={() => navigation.goBack()} />;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, flexGrow: 1, justifyContent: 'center' },
  banner: { backgroundColor: colors.navy, padding: 22, borderRadius: 20, gap: 8 },
  brand: { color: '#83D9D9', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  title: { color: colors.white, fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#C8DCE6', fontSize: 15 },
  panel: { backgroundColor: colors.white, borderRadius: 18, padding: 20, gap: 10 },
  message: { color: colors.danger, fontSize: 14, lineHeight: 20 },
});
