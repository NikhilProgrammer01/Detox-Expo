import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SuccessScreen() {
  const { role, name } = useLocalSearchParams<{ role: string; name: string }>();

  return (
    <View testID="success-screen" style={styles.container}>
      <Text style={styles.icon}>✓</Text>
      <Text testID="success-title" style={styles.title}>Registration Successful!</Text>
      <Text testID="success-message" style={styles.message}>
        Welcome, {name}. You are registered as a {role}.
      </Text>

      <TouchableOpacity testID="btn-go-home" style={styles.button} onPress={() => router.dismissAll()}>
        <Text style={styles.buttonText}>Go to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f0fdf4',
    gap: 16,
  },
  icon: { fontSize: 64, color: '#10b981' },
  title: { fontSize: 24, fontWeight: '700', color: '#065f46' },
  message: { fontSize: 16, color: '#374151', textAlign: 'center' },
  button: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
