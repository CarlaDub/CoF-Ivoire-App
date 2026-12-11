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

export default function LoginScreen({ navigation }) {
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const login = async () => {
    if (loading) return;

    setMessage('');
    setSuccess(false);

    if (!mail.trim() || !password) {
      setMessage('Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: mail.trim(),
          password: password,
        });

      if (error) {
        console.log('Erreur Supabase :', error.message);
        setMessage(error.message);
        return;
      }

      if (data.session) {
        setSuccess(true);
        setMessage('Connexion réussie !');
        setPassword('');
      }

    } catch (error) {
      setMessage('Une erreur est survenue. Veuillez réessayer.');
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
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.form}>

          <Image
            source={require('../assets/co-ivoire5.jpeg')}
            style={styles.logo}
            accessibilityLabel="Logo CoF-Ivoire"
          />

          <Text style={styles.title}>CONNEXION</Text>

          <TextInput
            style={styles.input}
            placeholder="Mail"
            accessibilityLabel="Mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={mail}
            onChangeText={setMail}
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Mot de passe"
              accessibilityLabel="Mot de passe"
              secureTextEntry={!visible}
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onChangeText={setPassword}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                visible ? 'Masquer le mot de passe' :
                'Afficher le mot de passe'
              }
              onPress={() => setVisible(!visible)}
            >
              <Ionicons
                name={visible ? 'eye-off' : 'eye'}
                size={24}
                color="gray"
              />
            </Pressable>
          </View>

          <Pressable
            onPress={() => navigation.navigate('ForgotPassword')}
            accessibilityRole="button"
            accessibilityLabel="Mot de passe oublié"
          >
            <Text style={styles.link}>
              Mot de passe oublié ?
            </Text>
          </Pressable>

          <Pressable
            style={styles.button}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading }}
            disabled={loading}
            onPress={login}
          >
            <Ionicons
              name="log-in-outline"
              size={24}
              color="#FFDF00"
            />
            <Text style={styles.buttonText}>
              Se connecter
            </Text>
          </Pressable>

          {message !== '' && (
            <Text
              style={success ? styles.success : styles.message}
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
                    Pas encore de compte ? S'inscrire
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
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000',
  },
  input: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#999999',
    borderRadius: 8,
    padding: 12,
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
    padding: 12,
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
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFDF00',
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    fontSize: 15,
    color: '#000000',
    textDecorationLine: 'underline',
  },
  message: {
    color: '#B00020',
    textAlign: 'center',
    fontSize: 14,
  },
  success: {
    color: '#185C36',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
});
