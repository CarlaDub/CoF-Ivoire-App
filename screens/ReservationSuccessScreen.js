import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getReservationById } from '../services/reservationService';

export default function ReservationSuccessScreen({
  route,
  navigation,
}) {
  const { reservationId } = route.params;

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const statuses = {
    pending: 'En attente de confirmation',
    confirmed: 'Confirmée',
    cancelled: 'Annulée',
    completed: 'Terminée',
  };

  useEffect(() => {
    let active = true;

    async function loadReservation() {
      setLoading(true);
      setError('');
      setReservation(null);

      try {
        const data = await getReservationById(
          reservationId
        );

        if (active) {
          setReservation(data);
        }
      } catch (err) {
        console.error(err.message);

        if (active) {
          setError(
            'Impossible de charger la réservation.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReservation();

    return () => {
      active = false;
    };
  }, [reservationId]);

  const returnHome = () => {
    navigation.popToTop();
    navigation.getParent()?.navigate('Accueil');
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
          name="checkmark-circle"
          size={90}
          color="#185C36"
        />

        <Text style={styles.title}>
          MERCI POUR VOTRE DEMANDE !
        </Text>

        <Text style={styles.subtitle}>
          Votre demande de réservation a été enregistrée.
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

        {!loading && reservation && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Réservation n°{reservation.id}
            </Text>

            <View style={styles.row}>
              <Ionicons
                name="person-outline"
                size={24}
                color="#185C36"
              />
              <Text style={styles.info}>
                {reservation.full_name}
              </Text>
            </View>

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

            <View style={styles.status}>
              <Text style={styles.statusText}>
                {statuses[reservation.status] ||
                  reservation.status}
              </Text>
            </View>

            {reservation.status === 'pending' && (
              <Text style={styles.notice}>
                Votre réservation doit être confirmée
                par le restaurant.
              </Text>
            )}
          </View>
        )}

        
      <Pressable
        style={[styles.button, { marginBottom: 15 }]}
        accessibilityRole="button"
        onPress={() =>
          navigation.replace('MyReservations')
        }
      >
        <Ionicons
          name="calendar-outline"
          size={24}
          color="#FFD700"
        />

        <Text style={styles.buttonText}>
          Voir mes réservations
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
    marginBottom: 20,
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
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  statusText: {
    color: '#856404',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },

  notice: {
    color: '#555555',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 15,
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
  },

  buttonText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },

  error: {
    color: '#C62828',
    fontSize: 16,
    marginVertical: 20,
    textAlign: 'center',
  },
});