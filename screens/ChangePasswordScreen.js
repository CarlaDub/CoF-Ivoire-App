
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { changePassword } from '../services/passwordService';

export default function ChangePasswordScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChangePassword = async () => {
    if (loading) return;

    setMessage('');
    setSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage('Veuillez remplir tous les champs.');
      return;
    }

    if (newPassword.length < 8) {
      setMessage('Minimum 8 caractères.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);

    try {
      await changePassword(currentPassword, newPassword);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setSuccess(true);
      setMessage('Mot de passe modifié avec succès !');
    } catch (error) {
      setSuccess(false);
      setMessage(error.message || 'Modification impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Ionicons
          name="lock-closed-outline"
          size={70}
          color="#185C36"
        />

        <Text style={styles.title}>
          Modifier mon mot de passe
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>
            Mot de passe actuel
          </Text>

          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
            accessibilityLabel="Mot de passe actuel"
          />

          <Text style={styles.label}>
            Nouveau mot de passe
          </Text>

          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
            accessibilityLabel="Nouveau mot de passe"
          />

          <Text style={styles.help}>
            Minimum 8 caractères.
          </Text>

          <Text style={styles.label}>
            Confirmer le nouveau mot de passe
          </Text>

          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
            accessibilityLabel="Confirmer le mot de passe"
          />

          <Pressable
            style={styles.showButton}
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#185C36"
            />

            <Text style={styles.showText}>
              {showPassword
                ? 'Masquer les mots de passe'
                : 'Afficher les mots de passe'}
            </Text>
          </Pressable>

          {message !== '' && (
            <View
              style={[
                styles.messageBox,
                success ? styles.successBox : styles.errorBox,
              ]}
              accessibilityLiveRegion="polite"
            >
              <Ionicons
                name={success
                  ? 'checkmark-circle-outline'
                  : 'alert-circle-outline'}
                size={25}
                color={success ? '#185C36' : '#B91C1C'}
              />

              <Text
                style={[
                  styles.message,
                  { color: success ? '#185C36' : '#B91C1C' },
                ]}
              >
                {message}
              </Text>
            </View>
          )}

          <Pressable
            style={[styles.button, loading && styles.disabled]}
            onPress={handleChangePassword}
            disabled={loading}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Enregistrer
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>
              {success ? 'Retour à mon compte' : 'Annuler'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 450,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    gap: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#AAAAAA',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#222222',
  },
  help: {
    color: '#666666',
    fontSize: 14,
  },
  showButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  showText: {
    color: '#185C36',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#185C36',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.6,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#185C36',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  cancelText: {
    color: '#185C36',
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  successBox: {
    backgroundColor: '#E8F5E9',
    borderColor: '#185C36',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderColor: '#B91C1C',
  },
  message: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
  },
});
