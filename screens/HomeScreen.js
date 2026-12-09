
import { StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen() {
  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <Image
        source={require('../assets/co-ivoire5.jpeg')}
        style={styles.logo}
        resizeMode="cover"
        accessibilityLabel="Logo CoF-Ivoire"
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 300,
    height: 300,
    borderRadius: 150,
  },
});
