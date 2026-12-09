import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import {
  updateReservationStatus
} from '../services/adminReservationService';

export default function AdminReservationDetailsScreen({
  route,
  navigation
}) {
  const [reservation, setReservation] = useState(
    route.params?.reservation
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdateStatus = async (status) => {
    if (!reservation || loading) {
      return;
    }

    try {
      setLoading(true);
      setError('');
      setMessage('');

      await updateReservationStatus(
        reservation.id,
        status
      );

      setReservation((previous) => ({
        ...previous,
        status
      }));

      setMessage('Statut modifié avec succès.');
    } catch (err) {
      setError(err.message || 'Erreur de modification.');
    } finally {
      setLoading(false);
    }
  };

  const renderInfo = (icon, label, value) => (
    <View style={styles.infoRow}>
      <Ionicons
        name={icon}
        size={24}
        color="#FF9500"
      />

      <View style={styles.infoContent}>
        <Text style={styles.label}>{label}</Text>

        <Text style={styles.value}>
          {value ?? 'Non renseigné'}
        </Text>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
        >
          <Text style={styles.backText}>
            ← Retour aux réservations
          </Text>
        </Pressable>

        <Text style={styles.title}>
          Détails de la réservation
        </Text>

        {!reservation ? (
          <Text style={styles.error}>
            Réservation introuvable.
          </Text>
        ) : (
          <View style={styles.card}>

            <Text style={styles.cardTitle}>
              Réservation #{reservation.id}
            </Text>

            {renderInfo(
              'person-outline',
              'Client',
              reservation.full_name
            )}

          {renderInfo(
            'mail-outline',
            'Adresse e-mail',
            reservation.email
          )}

          {renderInfo(
            'calendar-outline',
            'Date',
            reservation.reservation_date
          )}

          {renderInfo(
            'time-outline',
            'Heure',
            reservation.reservation_time
          )}

          {renderInfo(
            'people-outline',
            'Nombre de personnes',
            reservation.guests
          )}

          {renderInfo(
            'call-outline',
            'Téléphone',
            reservation.phone
          )}

          {renderInfo(
            'chatbubble-outline',
            'Commentaire',
            reservation.notes
          )}

          {renderInfo(
            'information-circle-outline',
            'Statut',
            reservation.status
          )}

            {loading && (
              <ActivityIndicator
                size="large"
                color="#FF9500"
              />
            )}

            {message !== '' && (
              <Text style={styles.success}>
                {message}
              </Text>
            )}

            {error !== '' && (
              <Text style={styles.error}>
                {error}
              </Text>
            )}

            {reservation.status === 'pending' && (
              <Pressable
                style={styles.confirmButton}
                disabled={loading}
                accessibilityRole="button"
                onPress={() => handleUpdateStatus('confirmed')}
              >
                <Text style={styles.buttonText}>
                  Confirmer la réservation
                </Text>
              </Pressable>
            )}

            {reservation.status === 'confirmed' && (
              <Pressable
                style={styles.completeButton}
                disabled={loading}
                accessibilityRole="button"
                onPress={() => handleUpdateStatus('completed')}
              >
                <Text style={styles.buttonText}>
                  Terminer la réservation
                </Text>
              </Pressable>
            )}

            {(
              reservation.status === 'pending' ||
              reservation.status === 'confirmed'
            ) && (
              <Pressable
                style={styles.cancelButton}
                disabled={loading}
                accessibilityRole="button"
                onPress={() => handleUpdateStatus('cancelled')}
              >
                <Text style={styles.buttonText}>
                  Annuler la réservation
                </Text>
              </Pressable>
            )}

            {(
              reservation.status === 'completed' ||
              reservation.status === 'cancelled'
            ) && (
              <Text style={styles.closedText}>
                Cette réservation est clôturée.
              </Text>
            )}

          </View>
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
    padding: 20
  },

  backButton: {
    marginBottom: 15,
    paddingVertical: 10
  },

  backText: {
    color: '#185C36',
    fontSize: 16,
    fontWeight: 'bold'
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 20
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 3
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },

  infoContent: {
    flex: 1,
    marginLeft: 12
  },

  label: {
    fontSize: 13,
    color: '#666'
  },

  value: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500'
  },

  error: {
    color: '#B00020',
    textAlign: 'center'
  },

  success: {
    color: '#15803D',
    textAlign: 'center',
    marginTop: 10
  },

  confirmButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 12,
    marginTop: 15
  },

  completeButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 12,
    marginTop: 15
  },

  cancelButton: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 12,
    marginTop: 15
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center'
  },

  closedText: {
    color: '#666666',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    fontWeight: 'bold'
  }
});