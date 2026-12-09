import { useState } from 'react';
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
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabase';
import { createOrder } from '../services/orderService';

export default function CheckoutScreen({ navigation }) {
  const { cart, total, totalItems, clearCart } = useCart();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [mode, setMode] = useState('Sur place');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const modes = [
    { name: 'Sur place', icon: 'restaurant-outline' },
    { name: 'À emporter', icon: 'bag-handle-outline' },
    { name: 'Livraison', icon: 'car-outline' },
  ];


  const confirmOrder = async () => {
    if (loading || orderId !== null) {
      return;
    }

    setMessage('');

    if (cart.length === 0) {
      setMessage('Votre panier est vide.');
      return;
    }

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setMessage('Veuillez remplir tous les champs.');
      return;
    }

    if (mode === 'Livraison' && !address.trim()) {
      setMessage('Veuillez saisir votre adresse.');
      return;
    }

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
        setMessage('Utilisez l’adresse e-mail de votre compte.');
        return;
      }

      const items = cart.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const id = await createOrder({
        fullName: name.trim(),
        phone: phone.trim(),
        orderType: mode,
        deliveryAddress:
          mode === 'Livraison' ? address.trim() : null,
        items,
      });

      setOrderId(id);
      clearCart();

      navigation.replace('OrderSuccess', {
        orderId: id,
      });

    } catch (error) {
      console.error('Erreur commande :', error.message);

      setMessage(
        'Impossible de confirmer la commande. Vérifiez votre historique avant de réessayer.'
      );
    } finally {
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

        <Pressable
          style={styles.back}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={25} />
          <Text>Retour au panier</Text>
        </Pressable>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>MA COMMANDE</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Informations du client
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
            Mode de commande
          </Text>

          {modes.map((item) => (
            <Pressable
              key={item.name}
              accessibilityRole="radio"
              accessibilityState={{
                checked: mode === item.name,
              }}
              onPress={() => {
                setMode(item.name);
                setMessage('');
              }}
              style={[
                styles.modeButton,
                mode === item.name && styles.activeMode,
              ]}
            >
              <Ionicons
                name={item.icon}
                size={24}
                color={
                  mode === item.name ? '#FFFFFF' : '#185C36'
                }
              />

              <Text
                style={[
                  styles.modeText,
                  mode === item.name && styles.activeText,
                ]}
              >
                {item.name}
              </Text>
            </Pressable>
          ))}

          {mode === 'Livraison' && (
            <>
              <Text style={styles.label}>
                Adresse de livraison
              </Text>

              <TextInput
                style={[styles.input, styles.address]}
                placeholder="Votre adresse complète"
                accessibilityLabel="Adresse de livraison"
                multiline
                value={address}
                onChangeText={setAddress}
              />

              <Text style={styles.notice}>
                Frais de livraison non calculés.
              </Text>
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Récapitulatif
          </Text>

          <Text style={styles.label}>
            {totalItems} article(s)
          </Text>

          {cart.map((item) => (
            <View key={item.id} style={styles.orderRow}>
              <Text style={styles.productName}>
                {item.quantity} × {item.name}
              </Text>

              <Text style={styles.productPrice}>
                {(item.prix * item.quantity).toFixed(2)} €
              </Text>
            </View>
          ))}

          <Text style={styles.total}>
            Total des produits : {total.toFixed(2)} €
          </Text>

          
          <Pressable
            style={[
              styles.confirmButton,
              (loading || orderId !== null) && { opacity: 0.5 },
            ]}
            accessibilityRole="button"
            disabled={loading || orderId !== null}
            onPress={confirmOrder}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#FFD700"
            />

            <Text style={styles.confirmText}>
              {loading
                ? 'Enregistrement en cours...'
                : orderId !== null
                  ? 'Commande enregistrée'
                  : 'Confirmer la commande'}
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
            Aucun paiement en ligne pour le moment.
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
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 25,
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
    fontSize: 23,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 10,
    backgroundColor: '#F8F8F8',
  },
  address: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#185C36',
    borderRadius: 10,
    marginBottom: 10,
  },
  activeMode: {
    backgroundColor: '#185C36',
  },
  modeText: {
    color: '#185C36',
    fontSize: 17,
    fontWeight: 'bold',
  },
  activeText: {
    color: '#FFFFFF',
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  productName: {
    fontSize: 16,
    flex: 1,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#185C36',
  },
  total: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
    marginVertical: 25,
  },
  confirmButton: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    gap: 10,
  },
  confirmText: {
    color: '#FFD700',
    fontSize: 17,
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