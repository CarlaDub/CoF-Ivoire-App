import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';

import {
  getAdminReservations,
  subscribeToReservations
} from '../services/adminReservationService';

export default function AdminReservationsScreen({navigation}) {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getAdminReservations();

      setReservations(data);
    } catch (err) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  }, []);

    useFocusEffect(
      useCallback(() => {
        loadReservations();

        const unsubscribe = subscribeToReservations(() => {
          loadReservations();
        });

        return () => {
          unsubscribe();
        };
      }, [loadReservations])
    );
  const filteredReservations = reservations.filter(
    (reservation) => {
      if (filter === 'all') {
        return true;
      }

      return reservation.status === filter;
    }
  );

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <Text style={styles.title}>
        Gestion des réservations
      </Text>
      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
      >
        <Text style={styles.backText}>
          ← Retour au tableau de bord
        </Text>
      </Pressable>
      <View style={styles.filters}>
        {[
          { value: 'all', label: 'Toutes' },
          { value: 'pending', label: 'En attente' },
          { value: 'confirmed', label: 'Confirmées' },
          { value: 'completed', label: 'Terminées' },
          { value: 'cancelled', label: 'Annulées' }
        ].map((item) => (
          <Pressable
            key={item.value}
            style={[
              styles.filterButton,
              filter === item.value && styles.activeFilter
            ]}
            onPress={() => setFilter(item.value)}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.filterText,
                filter === item.value && styles.activeFilterText
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#FF9500" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <>
          <Text style={styles.count}>
            {filteredReservations.length} réservation(s)
          </Text>

          <FlatList
            data={filteredReservations}
            keyExtractor={(item) => String(item.id)}
            ListEmptyComponent={
              <Text style={styles.empty}>
                Aucune réservation disponible.
              </Text>
            }
            renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() =>
                navigation.navigate(
                  'AdminReservationDetails',
                  { reservation: item }
                )
              }
              accessibilityRole="button"
            >
              <Text style={styles.cardTitle}>
                Réservation #{item.id}
              </Text>

              <Text>
                Statut : {item.status || 'Non renseigné'}
              </Text>

              <Text style={styles.detailsLink}>
                Voir les détails →
              </Text>
            </Pressable>
          )}
          />
        </>
      )}

      <Pressable
        style={styles.button}
        onPress={loadReservations}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          Actualiser
        </Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginBottom: 15,
    paddingVertical: 10
  },

  backText: {
    color: '#185C36',
    fontSize: 16,
    fontWeight: 'bold'
  },
    filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20
  },

  filterButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20
  },

  activeFilter: {
    backgroundColor: '#1B5E20'
  },

  filterText: {
    color: '#333333',
    fontWeight: '600'
  },

  activeFilterText: {
    color: '#FFFFFF'
  },
  container: {
    flex: 1,
    padding: 20
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#222'
  },

  count: {
    fontSize: 16,
    marginBottom: 15
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8
  },

  error: {
    color: '#B00020',
    marginBottom: 15
  },

  empty: {
    textAlign: 'center',
    marginTop: 20
  },

  button: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 12,
    marginTop: 15
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  detailsLink: {
    color: '#1B5E20',
    fontWeight: 'bold',
    marginTop: 10
  },
});