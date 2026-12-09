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

import { getMyOrders } from '../services/orderService';
import { supabase } from '../lib/supabase';

export default function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


 useFocusEffect(
  useCallback(() => {
    let active = true;
    let requestId = 0;
    let channel = null;

    async function loadOrders() {
      const currentRequest = ++requestId;

      try {
        const data = await getMyOrders();

        if (active && currentRequest === requestId) {
          setOrders(data || []);
          setError('');
        }
      } catch (err) {
        if (active && currentRequest === requestId) {
          console.error(err.message);
          setOrders([]);
          setError(
            'Connectez-vous ou réessayez plus tard.'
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
      setOrders([]);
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
        .channel(`my-orders-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            if (active) {
              loadOrders();
            }
          }
        )
        .subscribe((status) => {
          console.log('Realtime commandes :', status);

          if (active && status === 'SUBSCRIBED') {
            loadOrders();
          }
        });

      loadOrders();
    }

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          active = false;
          requestId++;

          setOrders([]);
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
        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Ionicons
          name="receipt-outline"
          size={55}
          color="#185C36"
        />

        <Text style={styles.title}>
          MES COMMANDES
        </Text>

        <Text style={styles.subtitle}>
          Retrouvez votre historique de commandes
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

        {!loading && !error && orders.length === 0 && (
          <View style={styles.card}>
            <Ionicons
              name="bag-outline"
              size={45}
              color="#185C36"
            />

            <Text style={styles.empty}>
              Vous n'avez aucune commande.
            </Text>
          </View>
        )}

        {!loading && orders.map((order) => {
          const totalItems =
            (order.order_items || []).reduce(
              (sum, item) => sum + item.quantity,
              0
            );

          return (
            <View
              key={order.id}
              style={styles.card}
            >
              <Text style={styles.orderTitle}>
                Commande n°{order.id}
              </Text>

              <Text style={styles.info}>
                {new Date(order.created_at)
                  .toLocaleString('fr-FR')}
              </Text>

              <View style={styles.status}>
                <Text style={styles.statusText}>
                  {statuses[order.status] || order.status}
                </Text>
              </View>

              <View style={styles.row}>
                <Ionicons
                  name="restaurant-outline"
                  size={22}
                  color="#185C36"
                />

                <Text style={styles.info}>
                  {order.order_type}
                </Text>
              </View>

              <View style={styles.summary}>
                <Text style={styles.info}>
                  {totalItems} article(s)
                </Text>

                <Text style={styles.total}>
                  {Number(order.total).toFixed(2)} €
                </Text>
              </View>

              <Pressable
                style={styles.button}
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('OrderDetails', {
                    orderId: order.id,
                  })
                }
              >
                <Text style={styles.buttonText}>
                  Voir les détails
                </Text>

                <Ionicons
                  name="chevron-forward"
                  size={22}
                  color="#FFD700"
                />
              </Pressable>
            </View>
          );
        })}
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
    marginVertical: 15,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#555555',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    maxWidth: 650,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  orderTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 10,
  },
  info: {
    fontSize: 16,
    color: '#555555',
  },
  status: {
    backgroundColor: '#FFF3CD',
    borderRadius: 10,
    padding: 10,
    marginVertical: 15,
  },
  statusText: {
    color: '#856404',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingVertical: 15,
  },
  total: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#185C36',
  },
  button: {
    backgroundColor: '#000000',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    marginVertical: 20,
  },
  empty: {
    fontSize: 17,
    color: '#555555',
    marginTop: 15,
  },
});
