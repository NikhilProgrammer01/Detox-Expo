import { Stack } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Select Role' }} />
      <Stack.Screen name="doctor" options={{ title: 'Doctor Registration' }} />
      <Stack.Screen name="patient" options={{ title: 'Patient Registration' }} />
      <Stack.Screen name="admin" options={{ title: 'Admin Registration' }} />
      <Stack.Screen name="success" options={{ headerShown: false }} />
    </Stack>
  );
}
