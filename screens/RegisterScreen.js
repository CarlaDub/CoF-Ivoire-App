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

export default function RegisterScreen({ navigation }) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordValid =
    password.length >= 6 && password.length <= 15;

  const register = async () => {
    if (loading) return;

    setSuccess(false);
    setMessage('');

    if (!nom.trim() || !prenom.trim() ||
        !pseudo.trim() || !mail.trim()) {
      setMessage('Veuillez remplir tous les champs.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      setMessage('Adresse mail invalide.');
      return;
    }

    if (!passwordValid) {
      setMessage(
        'Le mot de passe doit contenir entre 6 et 15 caractères.'
      );
      return;
    }

    if (!accepted) {
      setMessage(
        "Veuillez accepter les conditions d'utilisation."
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: mail.trim(),
        password: password,
        options: {
          data: {
            nom: nom.trim(),
            prenom: prenom.trim(),
            pseudo: pseudo.trim(),
            full_name: `${prenom.trim()} ${nom.trim()}`,
          },
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setSuccess(true);

      if (data.session) {
        setMessage('Inscription réussie !');
      } else {
        setMessage(
          'Vérifiez votre boîte e-mail pour confirmer votre inscription.'
        );
      }

      setPassword('');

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

          <Text style={styles.title}>
            BIENVENUE !
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nom"
            accessibilityLabel="Nom"
            value={nom}
            onChangeText={setNom}
          />

          <TextInput
            style={styles.input}
            placeholder="Prénom"
            accessibilityLabel="Prénom"
            value={prenom}
            onChangeText={setPrenom}
          />

          <TextInput
            style={styles.input}
            placeholder="Pseudo"
            accessibilityLabel="Pseudo"
            value={pseudo}
            onChangeText={setPseudo}
          />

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

          {password.length > 0 && !passwordValid && (
            <Text style={styles.error}>
              ⚠️ Entre 6 et 15 caractères.
            </Text>
          )}

          <Pressable
            style={styles.terms}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: accepted }}
            onPress={() => setAccepted(!accepted)}
          >
            <Ionicons
              name={accepted ? 'checkbox-outline' : 'square-outline'}
              size={24}
              color="black"
            />

            <Text style={styles.termsText}>
              J'ai lu et j'accepte les conditions
              d'utilisation
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.button,
              loading && { opacity: 0.6 },
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading }}
            disabled={loading}
            onPress={register}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#FFDF00"
            />

            <Text style={styles.buttonText}>
              {loading
                ? 'Inscription en cours...'
                : "Valider l'inscription"}
            </Text>
          </Pressable>

          {message !== '' && (
            <Text
              accessibilityLiveRegion="polite"
              style={success ? styles.success : styles.error}
            >
              {message}
            </Text>
          )}

            <Pressable
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
           >
                <Text style={styles.login}>
                    Tu as déjà un compte ? Se connecter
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
    gap: 15,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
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
  terms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  termsText: {
    flex: 1,
    fontSize: 15,
    color: '#000000',
    textDecorationLine: 'underline',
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
    gap: 8,
  },
  buttonText: {
    color: '#FFDF00',
    fontSize: 20,
    fontWeight: 'bold',
  },
  error: {
    color: '#B00020',
    fontSize: 14,
    textAlign: 'center',
  },
  success: {
    color: '#185C36',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  login: {
    fontSize: 15,
    color: '#000000',
    marginTop: 10,
  },
});

