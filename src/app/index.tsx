import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View testID="home-screen" style={styles.container}>
      <Text style={styles.title}>Select Your Role</Text>

      <TouchableOpacity testID="btn-doctor" style={[styles.button, styles.doctor]} onPress={() => router.push('/doctor')}>
        <Text style={styles.buttonText}>Doctor</Text>
      </TouchableOpacity>

      <TouchableOpacity testID="btn-patient" style={[styles.button, styles.patient]} onPress={() => router.push('/patient')}>
        <Text style={styles.buttonText}>Patient</Text>
      </TouchableOpacity>

      <TouchableOpacity testID="btn-admin" style={[styles.button, styles.admin]} onPress={() => router.push('/admin')}>
        <Text style={styles.buttonText}>Admin</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  button: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  doctor: { backgroundColor: '#3b82f6' },
  patient: { backgroundColor: '#10b981' },
  admin: { backgroundColor: '#8b5cf6' },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
