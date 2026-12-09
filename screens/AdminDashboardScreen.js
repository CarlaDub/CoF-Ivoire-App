import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { supabase } from '../lib/supabase';
import { getAdminStats } from '../services/adminService';

export default function AdminDashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadStats() {
        setLoading(true);
        setError('');
        setStats(null);

        try {
          const data = await getAdminStats();

          if (active) {
            setStats(data);
          }
        } catch (err) {
          console.error(err.message);

          if (active) {
            setError(
              'Accès refusé ou données indisponibles.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      const { data: { subscription } } =
        supabase.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') {
            active = false;
            setStats(null);
            setLoading(false);
            setError('Veuillez vous connecter.');
          }
        });

      loadStats();

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }, [])
  );

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erreur', 'Déconnexion impossible.');
      return;
    }

    setStats(null);
    setError('Vous êtes déconnecté.');
  };

  const cards = [
    {
      title: 'Commandes',
      value: stats?.orders,
      icon: 'receipt-outline'
    },
    {
      title: 'Réservations',
      value: stats?.reservations,
      icon: 'calendar-outline'
    },
    {
      title: 'Produits disponibles',
      value: stats?.products,
      icon: 'restaurant-outline'
    },
    {
      title: 'En attente',
      value: stats?.pendingOrders,
      icon: 'time-outline'
    }
  ];

  const actions = [
    {
      title: 'Gérer les commandes',
      icon: 'receipt-outline',
      route: 'AdminOrders'
    },
    {
      title: 'Gérer les réservations',
      icon: 'calendar-outline',
      route: 'AdminReservations'
    },
    {
      title: 'Gérer les produits',
      icon: 'restaurant-outline'
    },
    {
      title: 'Gérer les clients',
      icon: 'people-outline'
    },
    {
      title: 'Statistiques',
      icon: 'stats-chart-outline'
    }
  ];

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
        />

        <Ionicons
          name="shield-checkmark"
          size={55}
          color="#185C36"
        />

        <Text style={styles.title}>
          CoF-Ivoire ADMIN
        </Text>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#185C36"
          />
        )}

        {error !== '' && (
          <Text style={styles.error}>{error}</Text>
        )}

        {!loading && stats && !error && (
          <>
            <Text style={styles.subtitle}>
              Bienvenue, administrateur
            </Text>

            <View style={styles.grid}>
              {cards.map((card) => (
                <View
                  key={card.title}
                  style={styles.card}
                >
                  <Ionicons
                    name={card.icon}
                    size={30}
                    color="#185C36"
                  />

                  <Text style={styles.number}>
                    {card.value}
                  </Text>

                  <Text style={styles.label}>
                    {card.title}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>
              Gestion du restaurant
            </Text>

            
          {actions.map((action) => (
            <Pressable
              key={action.title}
              style={styles.action}
              disabled={!action.route}
              onPress={() => navigation.navigate(action.route)}
            >
              <Ionicons
                name={action.icon}
                size={25}
                color="#185C36"
              />

              <View style={styles.actionContent}>
                <Text style={styles.actionText}>
                  {action.title}
                </Text>

                {!action.route && (
                  <Text style={styles.comingSoon}>
                    Bientôt disponible
                  </Text>
                )}
              </View>

              {action.route && (
                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color="#185C36"
                />
              )}
            </Pressable>
          ))}


            <Pressable
              style={styles.logoutButton}
              onPress={logout}
            >
              <Ionicons
                name="log-out-outline"
                size={24}
                color="#FFFFFF"
              />

              <Text style={styles.logoutText}>
                Déconnexion
              </Text>
            </Pressable>
          </>
        )}

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 15
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginVertical: 10
  },
  subtitle: {
    fontSize: 17,
    color: '#555555',
    marginBottom: 25
  },
  grid: {
    width: '100%',
    maxWidth: 650,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 3
  },
  number: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#185C36',
    marginVertical: 8
  },
  label: {
    fontSize: 14,
    color: '#555555',
    textAlign: 'center'
  },
  sectionTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginVertical: 20
  },
  action: {
    width: '100%',
    maxWidth: 650,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12
  },
  actionContent: {
    flex: 1,
    marginLeft: 12
  },
  actionText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#185C36'
  },
  comingSoon: {
    fontSize: 13,
    color: '#777777',
    marginTop: 4
  },
  logoutButton: {
    width: '100%',
    maxWidth: 650,
    backgroundColor: '#B71C1C',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 10
  },
  error: {
    color: '#B71C1C',
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20
  }
});