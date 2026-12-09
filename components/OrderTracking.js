import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const steps = [
  {
    key: 'pending',
    title: 'En attente',
    description: 'Votre commande est enregistrée.',
    icon: 'time-outline',
  },
  {
    key: 'confirmed',
    title: 'Confirmée',
    description: 'Le restaurant accepte votre commande.',
    icon: 'clipboard-outline',
  },
  {
    key: 'preparing',
    title: 'En préparation',
    description: 'Le cuisinier prépare vos plats.',
    icon: 'flame-outline',
  },
  {
    key: 'ready',
    title: 'Prête',
    description: 'Votre commande est prête.',
    icon: 'restaurant-outline',
  },
  {
    key: 'completed',
    title: 'Terminée',
    description: 'Votre commande vous a été remise.',
    icon: 'checkmark-done-circle-outline',
  },
];

export default function OrderTracking({ status }) {
  const currentIndex = steps.findIndex(
    (step) => step.key === status
  );

  if (status === 'cancelled') {
    return (
      <View style={styles.cancelled}>
        <Ionicons
          name="close-circle-outline"
          size={45}
          color="#CC0000"
        />

        <Text style={styles.cancelledTitle}>
          Commande annulée
        </Text>

        <Text style={styles.description}>
          Cette commande a été annulée.
        </Text>
      </View>
    );
  }

  if (currentIndex === -1) {
    return (
      <Text style={styles.description}>
        Statut indisponible.
      </Text>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Suivi de votre commande
      </Text>

      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isActive = index <= currentIndex;

        return (
          <View
            key={step.key}
            style={styles.step}
          >
            <View style={styles.iconColumn}>
              <View
                style={[
                  styles.circle,
                  isActive && styles.activeCircle,
                ]}
              >
                <Ionicons
                  name={
                    isCompleted
                      ? 'checkmark'
                      : step.icon
                  }
                  size={24}
                  color={
                    isActive
                      ? '#FFFFFF'
                      : '#808080'
                  }
                />
              </View>

              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.line,
                    isCompleted && styles.activeLine,
                  ]}
                />
              )}
            </View>

            <View style={styles.stepContent}>
              <Text
                style={[
                  styles.stepTitle,
                  isActive && styles.activeTitle,
                ]}
              >
                {step.title}
              </Text>

              <Text style={styles.description}>
                {step.description}
              </Text>

              {isCurrent && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentText}>
                    Statut actuel
                  </Text>
                </View>
              )}

              {isCompleted && (
                <Text style={styles.completedText}>
                  Étape terminée
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 20,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 25,
  },
  step: {
    flexDirection: 'row',
    minHeight: 100,
  },
  iconColumn: {
    alignItems: 'center',
    width: 50,
  },
  circle: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCircle: {
    backgroundColor: '#185C36',
  },
  line: {
    width: 3,
    flex: 1,
    backgroundColor: '#DDDDDD',
  },
  activeLine: {
    backgroundColor: '#185C36',
  },
  stepContent: {
    flex: 1,
    paddingLeft: 15,
    paddingBottom: 25,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#777777',
  },
  activeTitle: {
    color: '#185C36',
  },
  description: {
    fontSize: 14,
    color: '#555555',
    marginTop: 5,
  },
  currentBadge: {
    backgroundColor: '#FFF3CD',
    alignSelf: 'flex-start',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  currentText: {
    color: '#856404',
    fontWeight: 'bold',
  },
  completedText: {
    color: '#185C36',
    fontSize: 13,
    marginTop: 8,
  },
  cancelled: {
    backgroundColor: '#FDE8E8',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 20,
  },
  cancelledTitle: {
    color: '#CC0000',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
  },
});
