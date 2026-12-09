import { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { getMyReservations } from '../services/reservationService';
import { supabase } from '../lib/supabase';

const statuses = {
  pending: {
    label: 'En attente de confirmation',
    background: '#FFF3CD',
    color: '#856404',
  },
  confirmed: {
    label: 'Confirmée',
    background: '#D4EDDA',
    color: '#185C36',
  },
  cancelled: {
    label: 'Annulée',
    background: '#F8D7DA',
    color: '#C62828',
  },
  completed: {
    label: 'Terminée',
    background: '#DCEBFF',
    color: '#1565C0',
  },
};

export default function MyReservationsScreen({
  navigation,
}) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
 
    useFocusEffect(
      useCallback(() => {
        let active = true;
        let channel = null;
        let requestId = 0;

        async function loadReservations() {
          const currentRequest = ++requestId;

          try {
            const data = await getMyReservations();

            if (active && currentRequest === requestId) {
              setReservations(data || []);
              setError('');
            }
          } catch (err) {
            console.error(err.message);

            if (active && currentRequest === requestId) {
              setReservations([]);
              setError(
                'Impossible de charger vos réservations.'
              );
            }
          } finally {
            if (active && currentRequest === requestId) {
              setLoading(false);
            }
          }
        }

        async function startRealtime() {
          setLoading(true);
          setError('');
          setReservations([]);

          const {
            data: { user },
            error,
          } = await supabase.auth.getUser();

          if (!active) {
            return;
          }

          if (error || !user) {
            setError('Veuillez vous connecter.');
            setLoading(false);
            return;
          }

          channel = supabase
            .channel(`my-reservations-${user.id}`)
            .on(
              'postgres_changes',
              {
                event: 'UPDATE',
                schema: 'public',
                table: 'reservations',
                filter: `user_id=eq.${user.id}`,
              },
              () => {
                if (active) {
                  loadReservations();
                }
              }
            )
            .subscribe((status) => {
              console.log(
                'Realtime réservations :',
                status
              );

              if (active && status === 'SUBSCRIBED') {
                loadReservations();
              }
            });

          loadReservations();
        }

        const { data: { subscription } } =
          supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT') {
              active = false;
              requestId++;

              setReservations([]);
              setLoading(false);
              setError('Veuillez vous connecter.');

              if (channel) {
                supabase.removeChannel(channel);
                channel = null;
              }
            }
          });

        startRealtime();

        return () => {
          active = false;
          subscription.unsubscribe();

          if (channel) {
            supabase.removeChannel(channel);
          }
        };
      }, [])
    );


  const newReservation = () => {
    navigation.replace('ReservationForm');
  };

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
      >
        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Ionicons
          name="calendar-outline"
          size={65}
          color="#185C36"
        />

        <Text style={styles.title}>
          MES RÉSERVATIONS
        </Text>

        <Text style={styles.subtitle}>
          Retrouvez toutes vos réservations CoF-Ivoire.
        </Text>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#185C36"
          />
        )}

        {error !== '' && (
          <Text style={styles.error}>
            {error}
          </Text>
        )}

        {!loading &&
          !error &&
          reservations.length === 0 && (
            <View style={styles.card}>
              <Text style={styles.empty}>
                Vous n'avez aucune réservation.
              </Text>
            </View>
          )}

        {!loading &&
          reservations.map((reservation) => {
            const status = statuses[reservation.status] || {
              label: reservation.status,
              background: '#EEEEEE',
              color: '#555555',
            };

            return (
              <View
                key={reservation.id}
                style={styles.card}
              >
                <Text style={styles.sectionTitle}>
                  Réservation n°{reservation.id}
                </Text>

                <View style={styles.row}>
                  <Ionicons
                    name="calendar-outline"
                    size={24}
                    color="#185C36"
                  />

                  <Text style={styles.info}>
                    {reservation.reservation_date
                      .split('-')
                      .reverse()
                      .join('/')}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Ionicons
                    name="time-outline"
                    size={24}
                    color="#185C36"
                  />

                  <Text style={styles.info}>
                    {reservation.reservation_time.slice(0, 5)}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Ionicons
                    name="people-outline"
                    size={24}
                    color="#185C36"
                  />

                  <Text style={styles.info}>
                    {reservation.guests} personne(s)
                  </Text>
                </View>

                {reservation.notes ? (
                  <View style={styles.notes}>
                    <Text style={styles.label}>
                      Demande particulière
                    </Text>

                    <Text style={styles.info}>
                      {reservation.notes}
                    </Text>
                  </View>
                ) : null}

                <View
                  style={[
                    styles.status,
                    {
                      backgroundColor: status.background,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: status.color },
                    ]}
                  >
                    {status.label}
                  </Text>
                </View>
              </View>
            );
          })}

        <Pressable
          style={styles.button}
          accessibilityRole="button"
          onPress={newReservation}
        >
          <Ionicons
            name="add-circle-outline"
            size={24}
            color="#FFD700"
          />

          <Text style={styles.buttonText}>
            Nouvelle réservation
          </Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },

  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginTop: 15,
  },

  subtitle: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginVertical: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '100%',
    maxWidth: 650,
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 10,
  },

  info: {
    fontSize: 17,
    color: '#333333',
    flexShrink: 1,
  },

  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 10,
  },

  notes: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },

  status: {
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  button: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
    borderRadius: 12,
    width: '100%',
    maxWidth: 650,
    marginTop: 10,
  },

  buttonText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },

  error: {
    color: '#C62828',
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20,
  },

  empty: {
    color: '#555555',
    fontSize: 18,
    textAlign: 'center',
  },
});
