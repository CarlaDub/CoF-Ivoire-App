
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // Modifier le mot de passe
  const updatePassword = async () => {
    if (loading || success) return;

    setMessage('');
    setSuccess(false);

    if (password.length < 6) {
      setMessage(
        'Le mot de passe doit contenir au moins 6 caractères.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Les mots de passe sont différents.');
      return;
    }

    setLoading(true);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        setMessage(
          'Lien invalide ou expiré. Demandez un nouveau lien.'
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setSuccess(true);
      setMessage('Mot de passe modifié avec succès !');

      setPassword('');
      setConfirmPassword('');
      setVisible(false);

    } catch (error) {
      setMessage('Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  // Quitter le mode récupération
  const returnToLogin = async () => {
    if (signingOut) return;

    setSigningOut(true);
    setLogoutError('');

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        setLogoutError(
          'Déconnexion impossible. Réessayez.'
        );
      }
    } catch (error) {
      setLogoutError(
        'Une erreur est survenue pendant la déconnexion.'
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>

          <Image
            source={require('../assets/co-ivoire5.jpeg')}
            style={styles.logo}
            accessibilityLabel="Logo CoF-Ivoire"
          />

          <Ionicons
            name={
              success
                ? 'checkmark-circle-outline'
                : 'lock-closed-outline'
            }
            size={65}
            color="#185C36"
          />

          <Text style={styles.title}>
            NOUVEAU MOT DE PASSE
          </Text>

          <Text style={styles.description}>
            {success
              ? 'Votre mot de passe a été modifié.'
              : 'Choisissez votre nouveau mot de passe.'}
          </Text>

          {!success && (
            <>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Nouveau mot de passe"
                  accessibilityLabel="Nouveau mot de passe"
                  secureTextEntry={!visible}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />

                <Pressable
                  onPress={() => setVisible(!visible)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    visible
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                >
                  <Ionicons
                    name={visible ? 'eye-off' : 'eye'}
                    size={24}
                    color="gray"
                  />
                </Pressable>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Confirmer le mot de passe"
                accessibilityLabel="Confirmer le mot de passe"
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
              />

              <Pressable
                style={[
                  styles.button,
                  loading && styles.disabledButton,
                ]}
                onPress={updatePassword}
                disabled={loading}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: loading,
                  busy: loading,
                }}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color="#FFDF00"
                />

                <Text style={styles.buttonText}>
                  {loading
                    ? 'Modification...'
                    : 'Valider'}
                </Text>
              </Pressable>
            </>
          )}

          {message !== '' && (
            <Text
              style={
                success
                  ? styles.success
                  : styles.error
              }
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          )}

          {success && (
            <Pressable
              style={[
                styles.button,
                signingOut && styles.disabledButton,
              ]}
              onPress={returnToLogin}
              disabled={signingOut}
              accessibilityRole="button"
              accessibilityState={{
                disabled: signingOut,
                busy: signingOut,
              }}
            >
              <Ionicons
                name="log-in-outline"
                size={24}
                color="#FFDF00"
              />

              <Text style={styles.buttonText}>
                {signingOut
                  ? 'Déconnexion...'
                  : 'Retour à la connexion'}
              </Text>
            </Pressable>
          )}

          {!success && (
            <Pressable
              onPress={returnToLogin}
              disabled={loading || signingOut}
              accessibilityRole="button"
            >
              <Text style={styles.link}>
                Annuler la récupération
              </Text>
            </Pressable>
          )}

          {logoutError !== '' && (
            <Text
              style={styles.error}
              accessibilityLiveRegion="polite"
            >
              {logoutError}
            </Text>
          )}

        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  form: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 20,
  },

  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },

  description: {
    fontSize: 16,
    color: '#333333',
    textAlign: 'center',
  },

  input: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#999999',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
  },

  passwordContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#999999',
    borderRadius: 8,
    padding: 15,
  },

  passwordInput: {
    flex: 1,
    fontSize: 16,
  },

  button: {
    backgroundColor: '#000000',
    width: '100%',
    maxWidth: 300,
    minHeight: 50,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 12,
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    color: '#FFDF00',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  success: {
    color: '#185C36',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  error: {
    color: '#B00020',
    textAlign: 'center',
  },

  link: {
    fontSize: 15,
    color: '#000000',
    textDecorationLine: 'underline',
    padding: 10,
  },
});