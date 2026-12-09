import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getProducts } from '../services/productService';

export default function MenuScreen({ navigation }) {
  const [category, setCategory] = useState('Tous');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();

        const formattedProducts = data.map((item) => ({
          ...item,
          prix: Number(item.prix ?? item.price),
          image: item.image_url
            ? { uri: item.image_url }
            : item.image || null,
        }));

        setProducts(formattedProducts);

        console.log('Produits Supabase :', formattedProducts);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les produits.');
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const categories = [
    'Tous',
    'Plats principaux',
    'Boissons',
    'Desserts',
  ];

  const filteredMenus = products.filter(
    (item) =>
      category === 'Tous' ||
      item.category === category
  );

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

        <Text style={styles.title}>NOTRE MENU</Text>

        <Text style={styles.subtitle}>
          🇨🇮 Saveurs ivoiriennes et françaises 🇫🇷
        </Text>

        <View style={styles.categories}>
          {categories.map((item) => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              accessibilityRole="button"
              accessibilityState={{
                selected: category === item,
              }}
              style={[
                styles.categoryButton,
                category === item && styles.activeCategory,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.activeText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator
              size="large"
              color="#185C36"
            />

            <Text style={styles.loadingText}>
              Chargement du menu...
            </Text>
          </View>
        )}

        {error !== '' && (
          <Text style={styles.error}>
            {error}
          </Text>
        )}

        {!loading && !error && (
          <Text style={styles.productCount}>
            {filteredMenus.length} produit(s)
          </Text>
        )}

        {!loading && !error && filteredMenus.length === 0 && (
          <Text>Aucun produit disponible.</Text>
        )}

        <View style={styles.grid}>
          {filteredMenus.map((item) => (
            <Pressable
              key={item.id}
              style={styles.card}
              accessibilityRole="button"
              accessibilityLabel={`Voir les détails de ${item.name}`}
              onPress={() =>
                navigation.navigate('ItemInfo', { item })
              }
            >

              {item.image ? (
                <Image
                  source={item.image}
                  style={styles.foodImage}
                  accessibilityLabel={item.name}
                />
              ) : (
                <View style={styles.placeholder}>
                  <Ionicons
                    name="restaurant-outline"
                    size={45}
                    color="#185C36"
                  />
                </View>
              )}

              <View style={styles.cardContent}>

                <Text style={styles.name}>
                  {item.name}
                </Text>

                <Text style={styles.description}>
                  {item.description || ''}
                </Text>

                <Text style={styles.price}>
                  {item.prix.toFixed(2)} €
                </Text>

                <View style={styles.details}>
                  <Text style={styles.detailsText}>
                    Voir les détails
                  </Text>

                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color="#185C36"
                  />
                </View>

              </View>
            </Pressable>
          ))}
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
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
  },
  subtitle: {
    fontSize: 15,
    marginTop: 10,
    textAlign: 'center',
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 25,
  },
  categoryButton: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#185C36',
  },
  activeCategory: {
    backgroundColor: '#185C36',
  },
  categoryText: {
    color: '#185C36',
    fontWeight: 'bold',
  },
  activeText: {
    color: '#FFFFFF',
  },
  loading: {
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 15,
    color: '#185C36',
    fontSize: 16,
  },
  error: {
    color: '#B00020',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  productCount: {
    fontSize: 16,
    color: '#185C36',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    width: '100%',
    maxWidth: 1200,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    width: '100%',
    maxWidth: 280,
    overflow: 'hidden',
    elevation: 3,
  },
  placeholder: {
    height: 150,
    backgroundColor: '#F2F2F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodImage: {
    width: '100%',
    height: 150,
  },
  cardContent: {
    padding: 15,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#185C36',
  },
  description: {
    fontSize: 14,
    color: '#555555',
    marginVertical: 10,
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#185C36',
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#DDDDDD',
    marginTop: 15,
    paddingTop: 12,
  },
  detailsText: {
    color: '#185C36',
    fontWeight: 'bold',
    fontSize: 15,
  },
});