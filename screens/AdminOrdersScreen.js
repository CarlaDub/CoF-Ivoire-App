import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { supabase } from '../lib/supabase';
import { getAdminOrders } from '../services/adminService';

const statuses = {
  pending: {
    label: 'En attente',
    background: '#FFF3CD',
    color: '#856404'
  },
  confirmed: {
    label: 'Confirmée',
    background: '#DCEBFF',
    color: '#1565C0'
  },
  preparing: {
    label: 'En préparation',
    background: '#FFE0B2',
    color: '#E65100'
  },
  ready: {
    label: 'Prête',
    background: '#D4EDDA',
    color: '#185C36'
  },
  completed: {
    label: 'Terminée',
    background: '#D4EDDA',
    color: '#185C36'
  },
  cancelled: {
    label: 'Annulée',
    background: '#F8D7DA',
    color: '#B71C1C'
  }
};

const filters = [
  { id: 'all', label: 'Toutes' },
  { id: 'pending', label: 'En attente' },
  { id: 'confirmed', label: 'Confirmées' },
  { id: 'preparing', label: 'En préparation' },
  { id: 'ready', label: 'Prêtes' },
  { id: 'completed', label: 'Terminées' },
  { id: 'cancelled', label: 'Annulées' }
];

export default function AdminOrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFilter, setSelectedFilter] =
  useState('all');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let requestId = 0;
      let channel = null;

      async function loadOrders() {
        if (!active) return;

        const currentRequest = ++requestId;

        try {
          const data = await getAdminOrders();

          if (active && currentRequest === requestId) {
            setOrders(data || []);
            setError('');
          }
        } catch (err) {
          console.error(err.message);

          if (active && currentRequest === requestId) {
            setOrders([]);
            setError(
              'Accès refusé ou commandes indisponibles.'
            );
          }
        } finally {
          if (active && currentRequest === requestId) {
            setLoading(false);
          }
        }
      }

      setLoading(true);
      setError('');
      setOrders([]);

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

      channel = supabase
        .channel('admin-orders-realtime')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'orders'
          },
          () => loadOrders()
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders'
          },
          () => loadOrders()
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            loadOrders();
          }
        });

      loadOrders();

      return () => {
        active = false;
        requestId++;

        subscription.unsubscribe();

        if (channel) {
          supabase.removeChannel(channel);
        }
      };
    }, [])
  );

  const filteredOrders = orders.filter((order) => {
    if (selectedFilter === 'all') {
      return true;
    }

    return order.status === selectedFilter;
  });

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#185C36"
          />

          <Text style={styles.backText}>
            Retour
          </Text>
        </Pressable>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
        />

        <Ionicons
          name="receipt-outline"
          size={50}
          color="#185C36"
        />

        <Text style={styles.title}>
          GESTION DES COMMANDES
        </Text>


        {!loading && !error && (
          <View style={styles.filters}>
            {filters.map((filter) => (
              <Pressable
                key={filter.id}
                accessibilityRole="button"
                accessibilityState={{
                  selected: selectedFilter === filter.id
                }}
                onPress={() => setSelectedFilter(filter.id)}
                style={[
                  styles.filterButton,
                  selectedFilter === filter.id &&
                    styles.activeFilter
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedFilter === filter.id &&
                      styles.activeFilterText
                  ]}
                >
                  {filter.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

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

        {!loading && !error && (
          <Text style={styles.subtitle}>
            {filteredOrders.length} commande(s) sur {orders.length}
          </Text>
        )}

        {!loading && !error && filteredOrders.length === 0 && (
          <Text style={styles.empty}>
            Aucune commande pour ce statut.
          </Text>
        )}

        {!loading && !error && filteredOrders.map((order) => {
          const status = statuses[order.status] || {
            label: order.status,
            background: '#EEEEEE',
            color: '#555555'
          };

          const totalItems = (order.order_items || [])
            .reduce(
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

              <View
                style={[
                  styles.status,
                  { backgroundColor: status.background }
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: status.color }
                  ]}
                >
                  {status.label}
                </Text>
              </View>

              <Text style={styles.info}>
                Client : {order.full_name}
              </Text>

              <Text style={styles.info}>
                Mode : {order.order_type}
              </Text>

              <Text style={styles.info}>
                Articles : {totalItems}
              </Text>

              <View style={styles.summary}>
                <Text style={styles.totalLabel}>
                  Total
                </Text>

                <Text style={styles.total}>
                  {Number(order.total).toFixed(2)} €
                </Text>
              </View>

              <Pressable
                style={styles.detailsButton}
                onPress={() =>
                  navigation.navigate('AdminOrderDetails', {
                    orderId: order.id
                  })
                }
              >
                <Text style={styles.detailsText}>
                  Voir les détails
                </Text>
              </Pressable>
            </View>
          );
        })}

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
    filters: {
    width: '100%',
    maxWidth: 650,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#185C36',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10
  },
  activeFilter: {
    backgroundColor: '#185C36'
  },
  filterText: {
    color: '#185C36',
    fontSize: 14,
    fontWeight: 'bold'
  },
  activeFilterText: {
    color: '#FFFFFF'
  },
  container: {
    flex: 1
  },
  content: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40
  },
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  backText: {
    fontSize: 16,
    color: '#185C36',
    marginLeft: 8
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 15
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginVertical: 15
  },
  subtitle: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 25
  },
  card: {
    width: '100%',
    maxWidth: 650,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 3
  },
  orderTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 10
  },
  info: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 8
  },
  status: {
    padding: 10,
    borderRadius: 10,
    marginVertical: 12
  },
  statusText: {
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#DDDDDD',
    paddingTop: 15,
    marginTop: 15
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#185C36'
  },
  total: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#185C36'
  },
  detailsButton: {
    backgroundColor: '#185C36',
    padding: 15,
    borderRadius: 10,
    marginTop: 20
  },
  detailsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  error: {
    color: '#B71C1C',
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20
  },
  empty: {
    fontSize: 17,
    color: '#555555',
    textAlign: 'center'
  }
});