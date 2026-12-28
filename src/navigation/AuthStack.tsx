import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthParams } from '@/navigation/types';
import { LoginScreen, RegisterScreen } from '@/screens/AuthScreens';
const Stack = createNativeStackNavigator<AuthParams>();
export function AuthStack() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>;
}
