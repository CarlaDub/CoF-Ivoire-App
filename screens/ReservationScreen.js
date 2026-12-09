import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { supabase } from '../lib/supabase';
import { createReservation } from '../services/reservationService';

export default function ReservationScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [message, setMessage] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [reservationId, setReservationId] = useState(null);
  const submitting = useRef(false);

  const hours = [
    '12:00', '12:30', '13:00', '13:30',
    '19:00', '19:30', '20:00', '20:30', '21:00',
  ];


  const confirmReservation = async () => {
    if (submitting.current || reservationId !== null) {
      return;
    }

    setMessage('');

    if (!name.trim() || !email.trim() ||
        !phone.trim() || !date.trim()) {
      setMessage('Veuillez remplir tous les champs.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setMessage('Utilisez le format AAAA-MM-JJ.');
      return;
    }

    const selectedDate = new Date(`${date}T00:00:00Z`);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== date
    ) {
      setMessage('Date invalide.');
      return;
    }

    if (guests < 1 || guests > 12) {
      setMessage('Choisissez entre 1 et 12 personnes.');
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const { data: { user }, error } =
        await supabase.auth.getUser();

      if (error || !user) {
        setMessage('Veuillez vous connecter.');
        return;
      }

      if (
        email.trim().toLowerCase() !==
        user.email?.toLowerCase()
      ) {
        setMessage(
          'Utilisez l’adresse e-mail de votre compte.'
        );
        return;
      }

      const id = await createReservation({
        fullName: name,
        phone: phone,
        reservationDate: date,
        reservationTime: time,
        guests: guests,
        notes: notes,
      });

      setReservationId(id);

        navigation.replace('ReservationSuccess', {
          reservationId: id,
        });

    } catch (error) {
      console.error('Erreur réservation :', error.message);

      setMessage(
        'Impossible d’envoyer la demande. ' +
        'Vérifiez vos informations et vos réservations ' +
        'avant de réessayer.'
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };


  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>
          RÉSERVER UNE TABLE
        </Text>

        <Text style={styles.subtitle}>
          🇨🇮 Bienvenue chez CoF-Ivoire 🇫🇷
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Vos informations
          </Text>

          <Text style={styles.label}>Nom et prénom</Text>
          <TextInput
            style={styles.input}
            placeholder="Votre nom et prénom"
            accessibilityLabel="Nom et prénom"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="Votre adresse e-mail"
            accessibilityLabel="Adresse e-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Téléphone</Text>
          <TextInput
            style={styles.input}
            placeholder="Votre numéro de téléphone"
            accessibilityLabel="Téléphone"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Votre réservation
          </Text>

          <View style={styles.labelRow}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color="#185C36"
            />
            <Text style={styles.label}>
              Date de réservation
            </Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="AAAA-MM-JJ"
            accessibilityLabel="Date de réservation"
            value={date}
            onChangeText={setDate}
            maxLength={10}
          />

          <View style={styles.labelRow}>
            <Ionicons
              name="time-outline"
              size={24}
              color="#185C36"
            />
            <Text style={styles.label}>
              Choisir une heure
            </Text>
          </View>

          <View style={styles.hours}>
            {hours.map((hour) => (
              <Pressable
                key={hour}
                accessibilityRole="button"
                accessibilityState={{
                  selected: time === hour,
                }}
                onPress={() => setTime(hour)}
                style={[
                  styles.hourButton,
                  time === hour && styles.activeHour,
                ]}
              >
                <Text
                  style={[
                    styles.hourText,
                    time === hour && styles.activeText,
                  ]}
                >
                  {hour}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.labelRow}>
            <Ionicons
              name="people-outline"
              size={24}
              color="#185C36"
            />
            <Text style={styles.label}>
              Nombre de personnes
            </Text>
          </View>

          <View style={styles.quantityRow}>
            <Pressable
              style={styles.quantityButton}
              accessibilityRole="button"
              accessibilityLabel="Diminuer le nombre de personnes"
              disabled={guests <= 1}
              onPress={() =>
                setGuests(Math.max(1, guests - 1))
              }
            >
              <Text style={styles.symbol}>−</Text>
            </Pressable>

            <Text style={styles.quantity}>
              {guests}
            </Text>

            <Pressable
              style={styles.quantityButton}
              accessibilityRole="button"
              accessibilityLabel="Augmenter le nombre de personnes"
              disabled={guests >= 12}
              onPress={() =>
                setGuests(Math.min(12, guests + 1))
              }
            >
              <Text style={styles.symbol}>+</Text>
            </Pressable>
          </View>

          
          <Text style={styles.label}>
            Demande particulière (facultatif)
          </Text>

          <TextInput
            style={[
              styles.input,
              { minHeight: 100, textAlignVertical: 'top' },
            ]}
            placeholder="Accessibilité, anniversaire..."
            accessibilityLabel="Demande particulière"
            value={notes}
            onChangeText={setNotes}
            multiline
            maxLength={500}
          />

          <Text style={styles.peopleText}>
            {guests} personne(s)
          </Text>
        </View>

        
        <View style={styles.card}>  
          <Pressable
            style={[
              styles.button,
              {
                width: '100%',
                maxWidth: 650,
                marginBottom: 20,
              },
            ]}
            accessibilityRole="button"
            disabled={loading}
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

          <Pressable
            style={[
              styles.button,
              {
                backgroundColor: '#185C36',
                marginBottom: 15,
                opacity: loading ? 0.6 : 1
              }
            ]}
            accessibilityRole="button"
            disabled={loading || reservationId !== null}
            onPress={confirmReservation}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#FFFFFF"
            />

            <Text style={[
              styles.buttonText,
              { color: '#FFFFFF' }
            ]}>
              {loading
                ? 'Envoi en cours...'
                : 'Envoyer ma réservation'}
            </Text>
          </Pressable>


          {message !== '' && (
            <Text
              style={styles.message}
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          )}

          <Text style={styles.notice}>
            Votre réservation doit être confirmée
            par le restaurant.
          </Text>
        </View>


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
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 10,
    marginBottom: 25,
    textAlign: 'center',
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
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 10,
  },
  hours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 15,
  },
  hourButton: {
    borderWidth: 1,
    borderColor: '#185C36',
    borderRadius: 10,
    padding: 12,
  },
  activeHour: {
    backgroundColor: '#185C36',
  },
  hourText: {
    color: '#185C36',
    fontWeight: 'bold',
  },
  activeText: {
    color: '#FFFFFF',
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 25,
    marginVertical: 20,
  },
  quantityButton: {
    backgroundColor: '#185C36',
    width: 45,
    height: 45,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbol: {
    color: '#FFFFFF',
    fontSize: 28,
  },
  quantity: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#185C36',
  },
  peopleText: {
    textAlign: 'center',
    fontSize: 18,
  },
  button: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  message: {
    color: '#185C36',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 15,
  },
  notice: {
    color: '#555555',
    textAlign: 'center',
    marginTop: 15,
  },
});