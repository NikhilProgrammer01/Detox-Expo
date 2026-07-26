import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function PatientForm() {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!name.trim() || !age.trim()) {
      setError('All fields are required.');
      return;
    }
    if (isNaN(Number(age)) || Number(age) <= 0) {
      setError('Age must be a valid number.');
      return;
    }
    setError('');
    router.push({ pathname: '/success', params: { role: 'Patient', name } });
  }

  return (
    <View testID="patient-form" style={styles.container}>
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        testID="input-name"
        style={styles.input}
        placeholder="Jane Doe"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Age</Text>
      <TextInput
        testID="input-age"
        style={styles.input}
        placeholder="30"
        keyboardType="numeric"
        value={age}
        onChangeText={setAge}
      />

      {error ? <Text testID="error-message" style={styles.error}>{error}</Text> : null}

      <TouchableOpacity testID="btn-submit" style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#f5f5f5', gap: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 8 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  error: { color: '#ef4444', fontSize: 14, marginTop: 4 },
  button: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
