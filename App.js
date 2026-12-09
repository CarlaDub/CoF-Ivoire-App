
import { StatusBar } from 'expo-status-bar';

import {
  NavigationContainer,
  createNavigationContainerRef
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Pressable
} from 'react-native';

// Écrans clients
import HomeScreen from './screens/HomeScreen';
import RegisterScreen from './screens/RegisterScreen';
import LoginScreen from './screens/LoginScreen';
import MenuScreen from './screens/MenuScreen';
import MapScreen from './screens/MapScreen';
import ItemInfoScreen from './screens/ItemInfoScreen';
import CartScreen from './screens/CartScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import OrderSuccessScreen from './screens/OrderSuccessScreen';
import ReservationScreen from './screens/ReservationScreen';
import ProfileScreen from './screens/ProfileScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';
import OrdersScreen from './screens/OrdersScreen';
import OrderDetailsScreen from './screens/OrderDetailsScreen';
import ReservationSuccessScreen from './screens/ReservationSuccessScreen';
import MyReservationsScreen from './screens/MyReservationsScreen';

// Écran administrateur
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import AdminOrdersScreen from './screens/AdminOrdersScreen';
import AdminOrderDetailsScreen from './screens/AdminOrderDetailsScreen';
import AdminReservationsScreen from './screens/AdminReservationsScreen';
import AdminReservationDetailsScreen from './screens/AdminReservationDetailsScreen';

// Services
import { supabase } from './lib/supabase';
import { checkIsAdmin } from './services/adminService';

// Panier
import { CartProvider, useCart } from './context/CartContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

// Authentification
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
      />
    </Stack.Navigator>
  );
}

// Menu
function MenuStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="MenuList"
        component={MenuScreen}
      />
      <Stack.Screen
        name="ItemInfo"
        component={ItemInfoScreen}
      />
    </Stack.Navigator>
  );
}

// Commandes
function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="OrdersList"
        component={OrdersScreen}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
      />
    </Stack.Navigator>
  );
}

// Panier
function CartStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="CartList"
        component={CartScreen}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
      />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
      />
    </Stack.Navigator>
  );
}

// Réservations
function ReservationStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="ReservationForm"
        component={ReservationScreen}
      />
      <Stack.Screen
        name="ReservationSuccess"
        component={ReservationSuccessScreen}
      />
      <Stack.Screen
        name="MyReservations"
        component={MyReservationsScreen}
      />
    </Stack.Navigator>
  );
}

// Navigation administrateur
function AdminStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
      />

      <Stack.Screen
        name="AdminOrders"
        component={AdminOrdersScreen}
      />

      <Stack.Screen
        name="AdminOrderDetails"
        component={AdminOrderDetailsScreen}
      />

      <Stack.Screen
        name="AdminReservations"
        component={AdminReservationsScreen}
      />

      <Stack.Screen
        name="AdminReservationDetails"
        component={AdminReservationDetailsScreen}
      />
    </Stack.Navigator>
  );
}

// Navigation client
function AppTabs() {
  const { totalItems } = useCart();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#185C36',
        tabBarInactiveTintColor: '#808080',
        tabBarStyle: {
          backgroundColor: '#FFFFFF'
        },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Accueil: 'home-outline',
            Inscription: 'person-add-outline',
            Menu: 'restaurant-outline',
            Panier: 'cart-outline',
            Commandes: 'receipt-outline',
            Réservation: 'calendar-outline',
            Maps: 'location-outline',
            Profile: 'person-circle-outline'
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        }
      })}
    >
      <Tab.Screen
        name="Accueil"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Inscription"
        component={AuthStack}
      />

      <Tab.Screen
        name="Menu"
        component={MenuStack}
      />

      <Tab.Screen
        name="Panier"
        component={CartStack}
        options={{
          tabBarBadge: totalItems > 0
            ? totalItems
            : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#185C36',
            color: '#FFFFFF'
          }
        }}
      />

      <Tab.Screen
        name="Commandes"
        component={OrdersStack}
      />

      <Tab.Screen
        name="Réservation"
        component={ReservationStack}
      />

      <Tab.Screen
        name="Maps"
        component={MapScreen}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Mon compte'
        }}
      />
    </Tab.Navigator>
  );
}

// Application principale
export default function App() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [userId, setUserId] = useState(null);

  const recoveryPending = useRef(false);
  const recoveryMode = useRef(false);

  const openResetPassword = () => {
    if (
      recoveryPending.current &&
      navigationRef.isReady()
    ) {
      recoveryPending.current = false;

      navigationRef.navigate('Inscription', {
        screen: 'ResetPassword'
      });
    }
  };

  useEffect(() => {
    let active = true;
    let requestId = 0;
    let timer = null;

    async function updateRole(session, currentRequest) {
      try {
        const admin = session
          ? await checkIsAdmin()
          : false;
        console.log('Droits administrateur :', admin);

        if (
          active &&
          currentRequest === requestId &&
          !recoveryMode.current
        ) {
          setIsAdmin(admin);
          setAuthError('');
          setLoading(false);
        }
      } catch (error) {
        console.error('Erreur rôle :', error.message);

        if (
          active &&
          currentRequest === requestId
        ) {
          setIsAdmin(false);
          setAuthError(
            'Impossible de vérifier vos droits.'
          );
          setLoading(false);
        }
      }
    }

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;

        console.log('Auth event :', event);

        if (event === 'TOKEN_REFRESHED') {
          return;
        }

        if (event === 'USER_UPDATED') {
          return;
        }

        const currentRequest = ++requestId;

        if (timer !== null) {
          clearTimeout(timer);
        }

        setUserId(session?.user?.id ?? null);

        if (event === 'PASSWORD_RECOVERY' && session) {
          recoveryMode.current = true;
          recoveryPending.current = true;

          setIsAdmin(false);
          setAuthError('');
          setLoading(false);

          return;
        }

        if (!session) {
          recoveryMode.current = false;
          recoveryPending.current = false;

          setIsAdmin(false);
          setAuthError('');
          setLoading(false);

          return;
        }

        if (recoveryMode.current) {
          return;
        }

        setIsAdmin(false);
        setAuthError('');
        setLoading(true);

        // Vérification en dehors du callback Supabase
        timer = setTimeout(() => {
          updateRole(session, currentRequest);
        }, 0);
      });

    return () => {
      active = false;
      requestId++;

      if (timer !== null) {
        clearTimeout(timer);
      }

      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!loading && !isAdmin && !authError) {
      openResetPassword();
    }
  }, [loading, isAdmin, authError]);

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError('Déconnexion impossible.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#185C36"
        />

        <Text style={styles.loadingText}>
          Vérification de votre compte...
        </Text>
      </View>
    );
  }

  if (authError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {authError}
        </Text>

        <Pressable
          style={styles.button}
          onPress={logout}
        >
          <Text style={styles.buttonText}>
            Se déconnecter
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <CartProvider key={userId ?? 'visitor'}>
      <NavigationContainer
        key={isAdmin ? 'admin' : 'client'}
        ref={navigationRef}
        onReady={openResetPassword}
      >
        <StatusBar style="dark" />

        {isAdmin ? (
          <AdminStack />
        ) : (
          <AppTabs />
        )}
      </NavigationContainer>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20
  },
  loadingText: {
    fontSize: 16,
    color: '#185C36',
    marginTop: 15,
    textAlign: 'center'
  },
  error: {
    color: '#B71C1C',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20
  },
  button: {
    backgroundColor: '#185C36',
    padding: 15,
    borderRadius: 10
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  }
});
