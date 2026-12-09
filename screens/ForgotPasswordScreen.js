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

export default function ForgotPasswordScreen({ navigation }) {
  const [mail, setMail] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetPassword = async () => {
    if (loading) return;

    setMessage('');
    setSuccess(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      setMessage('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setLoading(true);

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          mail.trim(),
          {
            redirectTo: 'http://localhost:8081',
          }
        );

      if (error) {
        console.error('Erreur Supabase :', error.message);
        setMessage(error.message);
        return;
      }

      setSuccess(true);
      setMessage(
        'Si un compte existe, vous recevrez un e-mail de réinitialisation.'
      );
    } catch (error) {
      setMessage('Une erreur est survenue.');
    } finally {
      setLoading(false);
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
            name="lock-closed-outline"
            size={65}
            color="#185C36"
          />

          <Text style={styles.title}>
            MOT DE PASSE OUBLIÉ
          </Text>

          <Text style={styles.description}>
            Saisissez votre adresse e-mail pour
            réinitialiser votre mot de passe.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Adresse e-mail"
            accessibilityLabel="Adresse e-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={mail}
            onChangeText={setMail}
          />

          <Pressable
            style={[
              styles.button,
              loading && { opacity: 0.5 },
            ]}
            onPress={resetPassword}
            disabled={loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading }}
          >
            <Ionicons
              name="mail-outline"
              size={24}
              color="#FFDF00"
            />

            <Text style={styles.buttonText}>
              {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
            </Text>
          </Pressable>

          {message !== '' && (
            <Text
              style={success ? styles.success : styles.error}
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          )}

          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
          >
            <Text style={styles.link}>
              Retour à la connexion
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
  },
  buttonText: {
    color: '#FFDF00',
    fontSize: 18,
    fontWeight: 'bold',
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
  },
});