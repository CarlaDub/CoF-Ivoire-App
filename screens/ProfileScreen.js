import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (active) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    setMessage('');

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage('Déconnexion impossible.');
      return;
    }

    setUser(null);
    setMessage('Déconnexion réussie !');
  };

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>MON COMPTE</Text>

        {loading ? (
          <Text>Chargement...</Text>
        ) : user ? (
          <>
            <Ionicons
              name="person-circle-outline"
              size={100}
              color="#185C36"
            />

            <Text style={styles.welcome}>
              Bienvenue {user.user_metadata?.prenom || ''} !
            </Text>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                Mes informations
              </Text>

              <Text style={styles.label}>Nom</Text>
              <Text style={styles.value}>
                {user.user_metadata?.nom || 'Non renseigné'}
              </Text>

              <Text style={styles.label}>Prénom</Text>
              <Text style={styles.value}>
                {user.user_metadata?.prenom || 'Non renseigné'}
              </Text>

              <Text style={styles.label}>Pseudo</Text>
              <Text style={styles.value}>
                {user.user_metadata?.pseudo || 'Non renseigné'}
              </Text>

              <Text style={styles.label}>Adresse e-mail</Text>
              <Text style={styles.value}>
                {user.email}
              </Text>
            </View>

            <Pressable
              style={styles.button}
              onPress={logout}
              accessibilityRole="button"
            >
              <Ionicons
                name="log-out-outline"
                size={24}
                color="#FFDF00"
              />

              <Text style={styles.buttonText}>
                Se déconnecter
              </Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.welcome}>
            Vous n'êtes pas connecté.
          </Text>
        )}

        {message !== '' && (
          <Text
            style={styles.message}
            accessibilityLiveRegion="polite"
          >
            {message}
          </Text>
        )}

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
    padding: 25,
    paddingTop: 40,
    gap: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
  },
  welcome: {
    fontSize: 24,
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
    elevation: 3,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#555555',
    marginTop: 12,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 5,
  },
  button: {
    backgroundColor: '#000000',
    borderRadius: 10,
    padding: 15,
    width: '100%',
    maxWidth: 300,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#FFDF00',
    fontSize: 20,
    fontWeight: 'bold',
  },
  message: {
    color: '#185C36',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});