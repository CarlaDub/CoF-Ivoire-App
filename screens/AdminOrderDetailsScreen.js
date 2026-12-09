import React, { useState, useCallback, useRef } from 'react';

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

import {
  getAdminOrderById,
  updateAdminOrderStatus
} from '../services/adminService';

import OrderTracking from '../components/OrderTracking';

const statuses = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  completed: 'Terminée',
  cancelled: 'Annulée'
};

const transitions = {
  pending: [
    { status: 'confirmed', label: 'Confirmer la commande' },
    { status: 'cancelled', label: 'Annuler la commande' }
  ],
  confirmed: [
    { status: 'preparing', label: 'Commencer la préparation' },
    { status: 'cancelled', label: 'Annuler la commande' }
  ],
  preparing: [
    { status: 'ready', label: 'Commande prête' },
    { status: 'cancelled', label: 'Annuler la commande' }
  ],
  ready: [
    { status: 'completed', label: 'Terminer la commande' },
    { status: 'cancelled', label: 'Annuler la commande' }
  ],
  completed: [],
  cancelled: []
};

export default function AdminOrderDetailsScreen({
  navigation,
  route
}) {
  const { orderId } = route.params;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(null);

const updatingRef = useRef(false);
const activeRef = useRef(false);
const reloadRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let requestId = 0;
      let channel = null;

      activeRef.current = true;

      setLoading(true);
      setOrder(null);
      setError('');
      setMessage('');
      setSelectedStatus(null);
      setUpdating(updatingRef.current);

      async function loadOrder() {
        if (!active) return;

        const currentRequest = ++requestId;

        try {
          const data = await getAdminOrderById(orderId);

          if (active && currentRequest === requestId) {
            setOrder(data);
            setError('');
          }
        } catch (err) {
          console.error(err.message);

          if (active && currentRequest === requestId) {
            setOrder(null);
            setError(
              'Accès refusé ou commande indisponible.'
            );
          }
        } finally {
          if (active && currentRequest === requestId) {
            setLoading(false);
          }
        }
      }

      reloadRef.current = loadOrder;

      const { data: { subscription } } =
        supabase.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') {
            active = false;
            activeRef.current = false;
            requestId++;

            reloadRef.current = null;

            setOrder(null);
            setLoading(false);
            setMessage('');
            setSelectedStatus(null);
            setError('Veuillez vous connecter.');

            if (channel) {
              supabase.removeChannel(channel);
              channel = null;
            }
          }
        });

      channel = supabase
        .channel(`admin-order-${orderId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `id=eq.${orderId}`
          },
          () => loadOrder()
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            loadOrder();
          }
        });

      loadOrder();

      return () => {
        active = false;
        activeRef.current = false;
        requestId++;

        reloadRef.current = null;

        subscription.unsubscribe();

        if (channel) {
          supabase.removeChannel(channel);
        }
      };
    }, [orderId])
  );

  const changeStatus = async (newStatus) => {
    if (updatingRef.current || !order) return;

    const allowed = (transitions[order.status] || [])
      .some((item) => item.status === newStatus);

    if (!allowed) {
      setSelectedStatus(null);
      setMessage('Ce changement de statut est interdit.');
      return;
    }

    const reload = reloadRef.current;

    updatingRef.current = true;
    setUpdating(true);
    setMessage('');

    try {
      await updateAdminOrderStatus(orderId, newStatus);

      if (reloadRef.current === reload && reload) {
        await reload();

        if (reloadRef.current === reload) {
          setMessage('Statut enregistré dans Supabase.');
        }
      }
    } catch (err) {
      console.error(err.message);

      if (reloadRef.current === reload && reload) {
        setMessage(
          'Modification non confirmée. Vérifiez le statut actuel.'
        );

        await reload();
      }
    } finally {
      updatingRef.current = false;

      if (activeRef.current) {
        setUpdating(false);
        setSelectedStatus(null);
      }
    }
  };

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

        {!loading && order && !error && (
          <>
            <Text style={styles.subtitle}>
              Commande n°{order.id}
            </Text>

            {/* Informations du client */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Informations du client
              </Text>

              <Text style={styles.info}>
                Nom : {order.full_name}
              </Text>

              <Text style={styles.info}>
                E-mail : {order.email}
              </Text>

              <Text style={styles.info}>
                Téléphone : {order.phone}
              </Text>
            </View>

            {/* Informations de la commande */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Informations de la commande
              </Text>

              <Text style={styles.info}>
                Mode : {order.order_type}
              </Text>

              <Text style={styles.info}>
                Date : {new Date(order.created_at)
                  .toLocaleString('fr-FR')}
              </Text>

              {order.order_type === 'Livraison' && (
                <Text style={styles.info}>
                  Adresse : {
                    order.delivery_address ||
                    'Non renseignée'
                  }
                </Text>
              )}

              <View style={styles.status}>
                <Text style={styles.statusText}>
                  {statuses[order.status] || order.status}
                </Text>
              </View>

              <OrderTracking status={order.status} />
            </View>

            {/* Produits commandés */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Produits commandés
              </Text>

              {(order.order_items || []).map((item) => (
                <View
                  key={item.id}
                  style={styles.productRow}
                >
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>
                      {item.products?.name ||
                        'Produit indisponible'}
                    </Text>

                    <Text style={styles.info}>
                      Quantité : {item.quantity}
                    </Text>

                    <Text style={styles.info}>
                      Prix unitaire : {
                        Number(item.unit_price).toFixed(2)
                      } €
                    </Text>
                  </View>

                  <Text style={styles.productPrice}>
                    {Number(item.subtotal).toFixed(2)} €
                  </Text>
                </View>
              ))}

              <View style={styles.summary}>
                <Text style={styles.totalLabel}>
                  Total
                </Text>

                <Text style={styles.total}>
                  {Number(order.total).toFixed(2)} €
                </Text>
              </View>
            </View>


            {/* Gestion du statut */}
            <View style={styles.card}>
            <Text style={styles.sectionTitle}>
                Gestion du statut
            </Text>

            {order.status === 'completed' && (
                <Text style={styles.info}>
                Cette commande est terminée.
                </Text>
            )}

            {order.status === 'cancelled' && (
                <Text style={styles.info}>
                Cette commande est annulée.
                </Text>
            )}

            {!selectedStatus && (
                (transitions[order.status] || []).map((action) => (
                <Pressable
                    key={action.status}
                    disabled={updating}
                    onPress={() => setSelectedStatus(action.status)}
                    style={[
                    styles.statusButton,
                    action.status === 'cancelled' &&
                        styles.cancelButton
                    ]}
                >
                    <Text style={styles.buttonText}>
                    {action.label}
                    </Text>
                </Pressable>
                ))
            )}

            {selectedStatus && (
                <View>
                <Text style={styles.info}>
                    Confirmer le nouveau statut :
                    {' '}{statuses[selectedStatus]} ?
                </Text>

                <Pressable
                    disabled={updating}
                    style={styles.statusButton}
                    onPress={() => changeStatus(selectedStatus)}
                >
                    <Text style={styles.buttonText}>
                    {updating ? 'Modification...' : 'Confirmer'}
                    </Text>
                </Pressable>

                <Pressable
                    disabled={updating}
                    style={styles.cancelButtonSecondary}
                    onPress={() => setSelectedStatus(null)}
                >
                    <Text style={styles.info}>
                    Retour
                    </Text>
                </Pressable>
                </View>
            )}

            {message !== '' && (
                <Text style={styles.info}>
                {message}
                </Text>
            )}
            </View>

          </>
        )}

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
    statusButton: {
    backgroundColor: '#185C36',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12
    },
    cancelButton: {
    backgroundColor: '#B71C1C'
    },
    cancelButtonSecondary: {
    backgroundColor: '#EEEEEE',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12
    },
    buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center'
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
    fontSize: 20,
    color: '#185C36',
    fontWeight: 'bold',
    marginBottom: 20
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
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 15
  },
  info: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 8
  },
  status: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 10,
    marginVertical: 15
  },
  statusText: {
    color: '#856404',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingVertical: 15
  },
  productInfo: {
    flex: 1,
    marginRight: 10
  },
  productName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 8
  },
  productPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#185C36'
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#185C36'
  },
  total: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#185C36'
  },
  error: {
    color: '#B71C1C',
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20
  }
});