import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    total,
    totalItems,
  } = useCart();

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>MON PANIER</Text>

        <Text style={styles.subtitle}>
          {totalItems} article(s)
        </Text>

        {cart.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="cart-outline"
              size={80}
              color="#185C36"
            />
            <Text style={styles.emptyText}>
              Votre panier est vide
            </Text>
          </View>
        ) : (
          <>
            {cart.map((item) => (
              <View key={item.id} style={styles.card}>

                {item.image && (
                  <Image
                    source={item.image}
                    style={styles.foodImage}
                    accessibilityLabel={item.name}
                  />
                )}

                <View style={styles.info}>
                  <Text style={styles.name}>
                    {item.name}
                  </Text>

                  <Text style={styles.price}>
                    {item.prix.toFixed(2)} € / unité
                  </Text>

                  <View style={styles.quantityRow}>
                    <Pressable
                      style={styles.quantityButton}
                      accessibilityRole="button"
                      accessibilityLabel="Diminuer la quantité"
                      onPress={() => decreaseQuantity(item.id)}
                    >
                      <Text style={styles.symbol}>−</Text>
                    </Pressable>

                    <Text style={styles.quantity}>
                      {item.quantity}
                    </Text>

                    <Pressable
                      style={styles.quantityButton}
                      accessibilityRole="button"
                      accessibilityLabel="Augmenter la quantité"
                      onPress={() => increaseQuantity(item.id)}
                    >
                      <Text style={styles.symbol}>+</Text>
                    </Pressable>
                  </View>

                  <Text style={styles.itemTotal}>
                    Total : {(item.prix * item.quantity).toFixed(2)} €
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Supprimer ${item.name}`}
                  onPress={() => removeFromCart(item.id)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={25}
                    color="#C62828"
                  />
                </Pressable>

              </View>
            ))}

            <View style={styles.summary}>
              <Text style={styles.total}>
                Total : {total.toFixed(2)} €
              </Text>

              <Pressable
                style={styles.clearButton}
                accessibilityRole="button"
                onPress={clearCart}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#C62828"
                />
                <Text style={styles.clearText}>
                  Vider le panier
                </Text>
              </Pressable>

              <Pressable
                style={styles.orderButton}
                accessibilityRole="button"
                onPress={() => navigation.navigate('Checkout')}
              >
                <Ionicons
                  name="bag-check-outline"
                  size={24}
                  color="#FFD700"
                />
                <Text style={styles.orderText}>
                  Commander
                </Text>
              </Pressable>

              <Text style={styles.notice}>
                 Préparer votre commande
              </Text>
            </View>
          </>
        )}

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
    fontSize: 32,
    fontWeight: 'bold',
    color: '#185C36',
  },
  subtitle: {
    fontSize: 18,
    marginVertical: 15,
  },
  empty: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    marginTop: 15,
    color: '#185C36',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    width: '100%',
    maxWidth: 650,
    gap: 12,
  },
  foodImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#185C36',
  },
  price: {
    fontSize: 15,
    marginTop: 5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginVertical: 10,
  },
  quantityButton: {
    backgroundColor: '#185C36',
    width: 35,
    height: 35,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: {
    color: '#FFFFFF',
    fontSize: 23,
  },
  quantity: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#185C36',
  },
  summary: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    width: '100%',
    maxWidth: 650,
    alignItems: 'center',
    marginTop: 15,
  },
  total: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#185C36',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 20,
  },
  clearText: {
    color: '#C62828',
    fontWeight: 'bold',
  },
  orderButton: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    width: '100%',
    gap: 10,
  },
  orderText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notice: {
    color: '#555555',
    marginTop: 10,
    textAlign: 'center',
  },
});