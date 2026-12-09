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

import { getOrderById } from '../services/orderService';
import { supabase } from '../lib/supabase';

import OrderTracking from '../components/OrderTracking';

export default function OrderDetailsScreen({
  route,
  navigation,
}) {
  const { orderId } = route.params;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


useFocusEffect(
  useCallback(() => {
    let active = true;
    let requestId = 0;
    let channel = null;

    async function loadOrder() {
      const currentRequest = ++requestId;

      try {
        const data = await getOrderById(orderId);

        if (active && currentRequest === requestId) {
          setOrder(data);
          setError('');
        }
      } catch (err) {
        if (active && currentRequest === requestId) {
          console.error(err.message);
          setOrder(null);
          setError(
            'Impossible de charger cette commande.'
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
      setOrder(null);
      setError('');

      const { data: { user }, error } =
        await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        setError('Veuillez vous connecter.');
        setLoading(false);
        return;
      }

      channel = supabase
        .channel(`order-details-${orderId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `id=eq.${orderId}`,
          },
          () => {
            if (active) {
              loadOrder();
            }
          }
        )
        .subscribe((status) => {
          console.log('Realtime commande :', status);

          if (active && status === 'SUBSCRIBED') {
            loadOrder();
          }
        });

      loadOrder();
    }

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          active = false;
          requestId++;

          setOrder(null);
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
  }, [orderId])
);


  const statuses = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
      >
        <Pressable
          style={styles.back}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#185C36"
          />

          <Text style={styles.backText}>
            Mes commandes
          </Text>
        </Pressable>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>
          DÉTAILS DE LA COMMANDE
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

        {!loading && order && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Commande n°{order.id}
            </Text>

            <Text style={styles.info}>
              Date : {
                new Date(order.created_at)
                  .toLocaleString('fr-FR')
              }
            </Text>

            <Text style={styles.info}>
              Mode : {order.order_type}
            </Text>

            <View style={styles.status}>
              <Text style={styles.statusText}>
                {statuses[order.status] || order.status}
              </Text>
            </View>

            <OrderTracking status={order.status} />

            <Text style={styles.sectionTitle}>
              Produits commandés
            </Text>

            {(order.order_items || []).map((item) => (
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
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color="#FFD700"
          />

          <Text style={styles.buttonText}>
            Retour à mes commandes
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
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  backText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#185C36',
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
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    maxWidth: 650,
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
    marginVertical: 15,
  },
  statusText: {
    color: '#856404',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    width: '100%',
    maxWidth: 650,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#FFD700',
    fontSize: 17,
    fontWeight: 'bold',
  },
  error: {
    color: '#CC0000',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
});