
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';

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
  Pressable,
  Platform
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
import ChangePasswordScreen from './screens/ChangePasswordScreen';

// Écrans administrateurs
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

import NetInfo from '@react-native-community/netinfo';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

const RECOVERY_KEY = 'cof_ivoire_recovery';

function saveRecovery(userId) {
  if (Platform.OS === 'web') {
    sessionStorage.setItem(RECOVERY_KEY, userId);
  }
}

function getRecovery() {
  if (Platform.OS === 'web') {
    return sessionStorage.getItem(RECOVERY_KEY);
  }

  return null;
}

function clearRecovery() {
  if (Platform.OS === 'web') {
    sessionStorage.removeItem(RECOVERY_KEY);
  }
}

// Authentification
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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
    </Stack.Navigator>
  );
}

// Récupération du mot de passe
function RecoveryStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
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

// Navigation du profil utilisateur
function ProfileStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="ProfileHome"
        component={ProfileScreen}
      />

      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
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
        component={ProfileStack}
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

  // Mode récupération du mot de passe
  const [isRecovering, setIsRecovering] = useState(false);

  const recoveryMode = useRef(false);
  const loginAfterRecovery = useRef(false);
  const processingRecovery = useRef(false);

  const retryRoleRef = useRef(null);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    let timer = null;
    let currentSession = null;
    let roleCheckFailed = false;

    // Activer le mode récupération
    function activateRecovery(session) {
      if (!active || !session?.user?.id) {
        return;
      }

      currentSession = session;
      roleCheckFailed = false;

      requestId++;

      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }

      saveRecovery(session.user.id);

      recoveryMode.current = true;

      setUserId(session.user.id);
      setIsRecovering(true);
      setIsAdmin(false);
      setAuthError('');
      setLoading(false);
    }
    // Traitement du lien de récupération Android
    async function handleRecoveryLink(url) {

      if (
        Platform.OS === 'web' ||
        !url ||
        !active ||
        processingRecovery.current
      ) {
        return;
    }

      const allowedLinks = [
        'cofivoire://reset-password',
        'exp://192.168.1.139:8081/--/reset-password',
        'exps://sysaoaq-anonymous-8081.exp.direct/--/reset-password',
      ];

      const baseUrl = url.split(/[?#]/)[0];

      if (!allowedLinks.includes(baseUrl)) {
        return;
      }

      processingRecovery.current = true;

      requestId++;

      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }

      setLoading(true);
      setIsAdmin(false);
      setAuthError('');

      try {
        const fragment = url.split('#')[1] || '';
        const params = new URLSearchParams(fragment);

        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        const type = params.get('type');

        if (
          type !== 'recovery' ||
          !accessToken ||
          !refreshToken
        ) {
          throw new Error('Lien de récupération invalide.');
        }

        const { data, error } =
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

        if (error || !data.session) {
          throw new Error('Session de récupération invalide.');
        }

        activateRecovery(data.session);

      } catch (error) {
        if (active) {
          setAuthError(
            'Lien de récupération invalide ou expiré.'
          );
          setLoading(false);
        }
      } finally {
        processingRecovery.current = false;
      }
    }


    // Vérification du rôle utilisateur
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
          roleCheckFailed = false;

          setIsAdmin(admin);
          setAuthError('');
          setLoading(false);
        }
      } catch (error) {
        console.error('Erreur rôle :', error.message);

        if (
          active &&
          currentRequest === requestId &&
          !recoveryMode.current
        ) {
          roleCheckFailed = true;

          setIsAdmin(false);

          setAuthError(
            'Impossible de vérifier vos droits.'
          );

          setLoading(false);
        }
      }
    }

    // Relancer la vérification des droits
    retryRoleRef.current = () => {
      if (
        !active ||
        !currentSession ||
        recoveryMode.current ||
        processingRecovery.current
      ) {
        return;
      }

      roleCheckFailed = false;

      const currentRequest = ++requestId;

      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }

      setIsAdmin(false);
      setAuthError('');
      setLoading(true);

      updateRole(currentSession, currentRequest);
    };


    // Surveillance de l'authentification Supabase
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;

        // Attendre la validation du lien Android
        if (processingRecovery.current) {
          return;
        }

        console.log('Auth event :', event);

        currentSession = session;

        if (event === 'TOKEN_REFRESHED') {
          return;
        }

        if (event === 'USER_UPDATED') {
          return;
        }

        roleCheckFailed = false;

        const currentRequest = ++requestId;

        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }

        setUserId(session?.user?.id ?? null);

        // Récupération du mot de passe
        if (
          session &&
          (
            event === 'PASSWORD_RECOVERY' ||
            getRecovery() === session.user.id
          )
        ) {
          saveRecovery(session.user.id);

          recoveryMode.current = true;

          setIsRecovering(true);
          setIsAdmin(false);
          setAuthError('');
          setLoading(false);

          return;
        }

        // Utilisateur déconnecté
        if (!session) {
            if (recoveryMode.current || getRecovery()) {
              loginAfterRecovery.current = true;
            }

            clearRecovery();

            recoveryMode.current = false;

            setIsRecovering(false);
            setIsAdmin(false);
            setAuthError('');
            setLoading(false);

            return;
          }

        // Ne pas changer de navigation pendant
        // la récupération du mot de passe
        if (recoveryMode.current) {
          return;
        }

        // Connexion normale
        setIsAdmin(false);
        setAuthError('');
        setLoading(true);

        // Vérification en dehors du callback Supabase
        timer = setTimeout(() => {
          updateRole(session, currentRequest);
        }, 0);
      });

      // Reconnexion automatique Web
      const handleOnline = () => {
        if (active && roleCheckFailed) {
          retryRoleRef.current?.();
        }
      };

      if (Platform.OS === 'web') {
        window.addEventListener('online', handleOnline);
      }

      // Reconnexion automatique Android
      const unsubscribeNetInfo = Platform.OS !== 'web'
        ? NetInfo.addEventListener((state) => {
            if (
              active &&
              roleCheckFailed &&
              state.isConnected === true &&
              state.isInternetReachable === true
            ) {
              retryRoleRef.current?.();
            }
          })
        : null;

      // Écoute des liens Android
      let linkingSubscription = null;

      if (Platform.OS !== 'web') {
        linkingSubscription = Linking.addEventListener(
          'url',
          ({ url }) => {
            handleRecoveryLink(url);
          }
        );

        // Lien reçu lorsque l'application est fermée
        Linking.getInitialURL()
          .then((url) => {
            if (active && url) {
              handleRecoveryLink(url);
            }
          })
          .catch(() => {
            console.warn('Impossible de lire le lien initial.');
          });
      }
          // Nettoyage
          return () => {
            active = false;
            requestId++;

            retryRoleRef.current = null;

            if (timer !== null) {
              clearTimeout(timer);
            }

            subscription.unsubscribe();
            linkingSubscription?.remove();

            if (Platform.OS === 'web') {
              window.removeEventListener('online', handleOnline);
            }

            if (unsubscribeNetInfo) {
              unsubscribeNetInfo();
            }
          };

  }, []);

  // Déconnexion
  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError('Déconnexion impossible.');
    }
  };

  // Écran de chargement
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

  // Écran d'erreur
  if (authError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {authError}
        </Text>

        {authError === 'Impossible de vérifier vos droits.' && (
          <Pressable
            style={[styles.button, { marginBottom: 15 }]}
            onPress={() => retryRoleRef.current?.()}
            accessibilityRole="button"
            accessibilityLabel="Réessayer la vérification des droits"
          >
            <Text style={styles.buttonText}>
              Réessayer
            </Text>
          </Pressable>
        )}

        <Pressable
          style={styles.button}
          onPress={logout}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            Se déconnecter
          </Text>
        </Pressable>
      </View>
    );
  }

  // Navigation principale
  return (
    <CartProvider key={userId ?? 'visitor'}>
      <NavigationContainer
        key={
          isRecovering
            ? 'recovery'
            : isAdmin
              ? 'admin'
              : 'client'
        }
        ref={navigationRef}
        onReady={() => {
          if (
            loginAfterRecovery.current &&
            !isRecovering &&
            !isAdmin &&
            navigationRef.isReady()
          ) {
            loginAfterRecovery.current = false;

            navigationRef.navigate('Inscription', {
              screen: 'Login'
            });
          }
        }}
      >
        <StatusBar style="dark" />

        {isRecovering ? (
          <RecoveryStack />
        ) : isAdmin ? (
          <AdminStack />
        ) : (
          <AppTabs />
        )}
      </NavigationContainer>
    </CartProvider>
  );
}
// Styles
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