import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

export default function ItemInfoScreen({ route, navigation }) {
  const { item } = route.params;
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const { addToCart } = useCart();

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#28C44D']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Pressable
          style={styles.back}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} />
          <Text>Retour</Text>
        </Pressable>

        {item.image && (
          <Image
            source={item.image}
            style={styles.image}
            accessibilityLabel={item.name}
          />
        )}

        <Text style={styles.title}>{item.name}</Text>

        <Text style={styles.description}>
          {item.description}
        </Text>

        <Text style={styles.price}>
          {item.prix.toFixed(2)} €
        </Text>

        <Text style={styles.label}>Quantité</Text>

        <View style={styles.quantityContainer}>
          <Pressable
            style={styles.quantityButton}
            onPress={() => {
              setQuantity(Math.max(1, quantity - 1));
              setMessage('');
            }}
            accessibilityLabel="Diminuer la quantité"
          >
            <Text style={styles.symbol}>−</Text>
          </Pressable>

          <Text style={styles.quantity}>{quantity}</Text>

          <Pressable
            style={styles.quantityButton}
            onPress={() => {
              setQuantity(quantity + 1);
              setMessage('');
            }}
            accessibilityLabel="Augmenter la quantité"
          >
            <Text style={styles.symbol}>+</Text>
          </Pressable>
        </View>

        <Text style={styles.total}>
          Total : {(item.prix * quantity).toFixed(2)} €
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => { addToCart(item, quantity); setMessage('Produit ajouté au panier !');}}
        >
          <Ionicons name="cart-outline" size={24} color="#FFD700" />

          <Text style={styles.buttonText}>
            Ajouter au panier
          </Text>
        </Pressable>

        <Text accessibilityLiveRegion="polite">
          {message}
        </Text>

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
    padding: 25,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  image: {
    width: '100%',
    maxWidth: 450,
    height: 260,
    borderRadius: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#185C36',
    marginTop: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 17,
    textAlign: 'center',
    marginVertical: 15,
    maxWidth: 450,
  },
  price: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#185C36',
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
  },
  quantityContainer: {
    flexDirection: 'row',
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  total: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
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
    maxWidth: 350,
  },
  buttonText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
});