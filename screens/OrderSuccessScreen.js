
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
import { getOrderById } from '../services/orderService';

export default function OrderSuccessScreen({
  route,
  navigation,
}) {
  const { orderId } = route.params;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await getOrderById(orderId);
        setOrder(data);
      } catch (err) {
        console.error(err.message);
        setError(
          'Impossible de charger le récapitulatif.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [orderId]);

  const statuses = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    completed: 'Terminée',
    cancelled: 'Annulée',
  };

  const returnToMenu = () => {
    navigation.popToTop();

    navigation.getParent()?.navigate('Menu', {
      screen: 'MenuList',
    });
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
          size={85}
          color="#185C36"
        />

        <Text style={styles.title}>
          MERCI POUR VOTRE COMMANDE !
        </Text>

        <Text style={styles.subtitle}>
          Votre commande n°{orderId} a été enregistrée.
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

        {order && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Commande n°{order.id}
            </Text>

            <Text style={styles.info}>
              Mode : {order.order_type}
            </Text>

            <Text style={styles.info}>
              Date : {
                new Date(order.created_at)
                  .toLocaleString('fr-FR')
              }
            </Text>

            <View style={styles.status}>
              <Text style={styles.statusText}>
                {statuses[order.status] || order.status}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Récapitulatif
            </Text>

            {order.order_items.map((item) => (
              <View
                key={item.id}
                style={styles.orderRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>
                    {item.quantity} × {
                      item.products?.name || 'Produit'
                    }
                  </Text>

                  <Text style={styles.info}>
                    {Number(item.unit_price).toFixed(2)}
                    {' € / unité'}
                  </Text>
                </View>

                <Text style={styles.price}>
                  {Number(item.subtotal).toFixed(2)} €
                </Text>
              </View>
            ))}

            <Text style={styles.total}>
              Total : {Number(order.total).toFixed(2)} €
            </Text>

            <Text style={styles.notice}>
              Aucun paiement en ligne effectué.
            </Text>
          </View>
        )}

        <Pressable
          style={styles.button}
          accessibilityRole="button"
          onPress={returnToMenu}
        >
          <Ionicons
            name="restaurant-outline"
            size={24}
            color="#FFD700"
          />

          <Text style={styles.buttonText}>
            Retour au menu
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
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginVertical: 15,
  },
  subtitle: {
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 25,
  },
  card: {
    width: '100%',
    maxWidth: 650,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginVertical: 15,
  },
  info: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 8,
  },
  status: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 10,
    marginVertical: 10,
  },
  statusText: {
    color: '#856404',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  productName: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#185C36',
  },
  total: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginTop: 25,
  },
  notice: {
    color: '#555555',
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
    color: '#CC0000',
    textAlign: 'center',
    marginBottom: 20,
  },
});
