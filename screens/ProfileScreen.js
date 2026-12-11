import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  StyleSheet,
  ScrollView,
  AppState,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { getProfile, updateProfile, updateAvatar, } from '../services/profileService';

import * as ImagePicker from 'expo-image-picker';

import { uploadAvatar, getAvatarUrl, deleteAvatar, } from '../services/avatarService';

import NetInfo from '@react-native-community/netinfo';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    pseudo: '',
    phone: '',
  });

   useEffect(() => {
      let active = true;

      const { data: { subscription } } =
        supabase.auth.onAuthStateChange((_event, session) => {
          if (active) {
            setUser(session?.user ?? null);
            setLoading(false);
          }
        });

      async function loadUser() {
        try {
          const { data, error } = await supabase.auth.getSession();

          if (error) {
            throw error;
          }

          if (active) {
            setUser(data.session?.user ?? null);
          }
        } catch (error) {
          if (active) {
            setMessageType('error');
            setMessage('Impossible de charger la session.');
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadUser();

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }, []);

    useEffect(() => {
      let active = true;

      setProfile(null);
      setProfileError('');
      setEditing(false);

      setForm({
        nom: '',
        prenom: '',
        pseudo: '',
        phone: '',
      });

      if (!user?.id) {
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);

      async function loadProfile() {
        try {
          const data = await getProfile(user.id);

          if (active && data.id === user.id) {
            setProfile(data);
          }
        } catch (error) {
          if (active) {
            setProfileError('Impossible de charger le profil.');
            console.error('Erreur profil :', error.message);
          }
        } finally {
          if (active) {
            setProfileLoading(false);
          }
        }
      }

      loadProfile();

      return () => {
        active = false;
      };
    }, [user?.id]);


    useEffect(() => {
      let active = true;
      let inFlight = false;

      setAvatarUrl(null);
      setAvatarLoading(false);

      if (
        !user?.id ||
        profile?.id !== user.id ||
        !profile?.avatar_url
      ) {
        return;
      }

      setAvatarLoading(true);

      async function loadAvatar() {
        if (!active || inFlight) {
          return;
        }

        inFlight = true;

        try {
          const url = await getAvatarUrl(profile.avatar_url);

          if (active) {
            setAvatarUrl(url);
          }
        } catch (error) {
          if (active) {
            console.error('Erreur photo :', error.message);
          }
        } finally {
          inFlight = false;

          if (active) {
            setAvatarLoading(false);
          }
        }
      }

      // Premier chargement
      loadAvatar();

      // Renouvellement toutes les 50 minutes
      const interval = setInterval(
        loadAvatar,
        50 * 60 * 1000
      );

      // Renouveler le lien au retour sur Android ou iOS
      const subscription = Platform.OS !== 'web'
        ? AppState.addEventListener('change', (state) => {
            if (state === 'active') {
              loadAvatar();
            }
          })
        : null;

        // Renouveler le lien au retour sur Web
        const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible') {
            loadAvatar();
          }
        };


        if (Platform.OS === 'web') {
          document.addEventListener(
            'visibilitychange',
            handleVisibilityChange
          );

          window.addEventListener('online', loadAvatar);
        }

      // Détecter la reconnexion sur Android et iOS
      let wasOffline = false;

      const unsubscribeNetInfo = Platform.OS !== 'web'
        ? NetInfo.addEventListener((state) => {
            if (
              state.isConnected === false ||
              state.isInternetReachable === false
            ) {
              wasOffline = true;
            } else if (
              wasOffline &&
              state.isConnected === true &&
              state.isInternetReachable === true
            ) {
              wasOffline = false;
              loadAvatar();
            }
          })
        : null;

      // Nettoyage
      return () => {
        active = false;
        clearInterval(interval);
        subscription?.remove();
        unsubscribeNetInfo?.();

        if (Platform.OS === 'web') {
          document.removeEventListener(
            'visibilitychange',
            handleVisibilityChange
          );

          window.removeEventListener('online', loadAvatar);
        }
      };

    }, [user?.id, profile?.id, profile?.avatar_url]);

    const pickAvatar = async () => {
      if (
        !user?.id ||
        profile?.id !== user.id ||
        avatarUploading ||
        saving ||
        editing
      ) {
        return;
      }

      setMessage('');
      setMessageType('');
      setAvatarUploading(true);

      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

        if (result.canceled) {
          return;
        }

        const asset = result.assets[0];
        const oldPath = profile.avatar_url;

        // 1. Enregistrer la nouvelle photo
        const filePath = await uploadAvatar(user.id, asset);

        // 2. Mettre à jour le profil
        let data;

        try {
          data = await updateAvatar(user.id, filePath);
        } catch (error) {
          // Vérifier si Supabase a enregistré la photo
          const currentProfile = await getProfile(user.id)
            .catch(() => null);

          if (currentProfile?.avatar_url === filePath) {
            data = currentProfile;
          } else {
            setMessageType('error');
            setMessage(
              'Enregistrement non confirmé. Vérifiez votre profil après reconnexion.'
            );

            console.error('Erreur enregistrement photo :', error.message);
            return;
          }
        }

        setAvatarUrl(null);
        setProfile(data);

      // 3. Supprimer l'ancienne photo
      if (oldPath && oldPath !== filePath) {
        try {
          await deleteAvatar(oldPath);
        } catch (error) {
          console.error(
            'Nettoyage ancienne photo :',
            error.message
          );

          setMessageType('error');
          setMessage(
            'Nouvelle photo enregistrée, mais ancienne photo à nettoyer.'
          );

          return;
        }
      }

        setMessageType('success');
        setMessage('Photo de profil modifiée avec succès !');

      } catch (error) {
        setMessageType('error');
        setMessage('Impossible de modifier la photo.');

        console.error('Erreur photo :', error.message);

      } finally {
        setAvatarUploading(false);
      }
    };

    const removeAvatar = async () => {
      if (
        !user?.id ||
        profile?.id !== user.id ||
        !profile?.avatar_url ||
        avatarUploading ||
        saving ||
        editing
      ) {
        return;
      }

      setMessage('');
      setMessageType('');
      setAvatarUploading(true);

      try {
        const oldPath = profile.avatar_url;

        // 1. Retirer la photo du profil
        const data = await updateAvatar(user.id, null);

        setProfile(data);
        setAvatarUrl(null);

        // 2. Supprimer le fichier dans Storage
        try {
          await deleteAvatar(oldPath);
        } catch (error) {
          console.error(
            'Nettoyage photo :',
            error.message
          );

          setMessageType('error');
          setMessage(
            'Photo retirée du profil, mais le fichier reste à nettoyer.'
          );

          return;
        }

        setMessageType('success');
        setMessage('Photo de profil supprimée avec succès !');

      } catch (error) {
        setMessageType('error');
        setMessage('Impossible de retirer la photo du profil.');

        console.error('Erreur photo :', error.message);

      } finally {
        setAvatarUploading(false);
      }
    };

  const startEditing = () => {
    if (!profile || profile.id !== user?.id) {
      return;
    }

    setMessage('');

    setForm({
      nom: profile.nom || '',
      prenom: profile.prenom || '',
      pseudo: profile.pseudo || '',
      phone: profile.phone || '',
    });

    setEditing(true);
  };

  const saveProfile = async () => {
    if (!user?.id || saving || profile?.id !== user.id) {
      return;
    }

    setMessage('');
    setMessageType('');

    if (
      !form.nom.trim() ||
      !form.prenom.trim() ||
      !form.pseudo.trim()
    ) {
      setMessageType('error');
      setMessage('Veuillez remplir les champs obligatoires.');
      return;
    }

    setSaving(true);

    try {
      const data = await updateProfile(user.id, form);

      setProfile(data);
      setEditing(false);

      setMessageType('success');
      setMessage('Profil modifié avec succès !');
    } catch (error) {
      setMessageType('error');
      setMessage('Impossible de modifier le profil.');
      console.error('Erreur profil :', error.message);
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
  if (saving) {
    return;
  }

  setEditing(false);
  setMessage('');
};

  const logout = async () => {
    setMessage('');

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessageType('error');
      setMessage('Déconnexion impossible.');
      return;
    }

    setUser(null);
    setMessageType('success');
    setMessage('Déconnexion réussie !');
  };

  return (
    <LinearGradient
      colors={['#FF9500', '#FFFFFF', '#34C759']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>

        <Image
          source={require('../assets/co-ivoire5.jpeg')}
          style={styles.logo}
          accessibilityLabel="Logo CoF-Ivoire"
        />

        <Text style={styles.title}>MON COMPTE</Text>

        {loading ? (
          <Text>Chargement...</Text>
        ) : user ? (
          <>
            <View style={styles.avatarContainer}>
              {avatarLoading ? (
                <Text>Chargement de la photo...</Text>
              ) : avatarUrl && profile?.id === user.id ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.avatar}
                  accessibilityLabel="Photo de profil"
                />
              ) : (
                <Ionicons
                  name="person-circle-outline"
                  size={120}
                  color="#185C36"
                />
              )}

              {profile?.id === user.id && (
                <>
                  <Pressable
                    style={styles.avatarButton}
                    onPress={pickAvatar}
                    disabled={avatarUploading || saving || editing}
                    accessibilityRole="button"
                  >
                    <Ionicons
                      name="camera-outline"
                      size={22}
                      color="#FFFFFF"
                    />

                    <Text style={styles.avatarButtonText}>
                      {avatarUploading
                        ? 'Traitement...'
                        : 'Modifier ma photo'}
                    </Text>
                  </Pressable>

                  {profile.avatar_url && (
                    <Pressable
                      style={styles.removeAvatarButton}
                      onPress={removeAvatar}
                      disabled={avatarUploading || saving || editing}
                      accessibilityRole="button"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#B91C1C"
                      />

                      <Text style={styles.removeAvatarText}>
                        Supprimer ma photo
                      </Text>
                    </Pressable>
                  )}
                </>
              )}
            </View>

            <Text style={styles.welcome}>
              Bienvenue {profile?.prenom || ''} !
            </Text>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {editing ? 'Modifier mon profil' : 'Mes informations'}
              </Text>

              {profileLoading ? (
                <Text>Chargement du profil...</Text>
              ) : profileError ? (
                <Text accessibilityLiveRegion="polite">
                  {profileError}
                </Text>
              ) : profile?.id === user.id ? (
                <>
                  {editing ? (
                    <>
                      <Text style={styles.label}>Nom *</Text>
                      <TextInput
                        style={styles.input}
                        value={form.nom}
                        onChangeText={(text) =>
                          setForm((prev) => ({ ...prev, nom: text }))
                        }
                        accessibilityLabel="Nom"
                        editable={!saving}
                      />

                      <Text style={styles.label}>Prénom *</Text>
                      <TextInput
                        style={styles.input}
                        value={form.prenom}
                        onChangeText={(text) =>
                          setForm((prev) => ({ ...prev, prenom: text }))
                        }
                        accessibilityLabel="Prénom"
                        editable={!saving}
                      />

                      <Text style={styles.label}>Pseudo *</Text>
                      <TextInput
                        style={styles.input}
                        value={form.pseudo}
                        onChangeText={(text) =>
                          setForm((prev) => ({ ...prev, pseudo: text }))
                        }
                        accessibilityLabel="Pseudo"
                        editable={!saving}
                      />

                      <Text style={styles.label}>Téléphone</Text>
                      <TextInput
                        style={styles.input}
                        value={form.phone}
                        onChangeText={(text) =>
                          setForm((prev) => ({ ...prev, phone: text }))
                        }
                        keyboardType="phone-pad"
                        placeholder="Votre numéro de téléphone"
                        accessibilityLabel="Téléphone"
                        editable={!saving}
                      />

                      <Text style={styles.label}>* Champs obligatoires</Text>

                      <Pressable
                        style={styles.editButton}
                        onPress={saveProfile}
                        disabled={saving}
                        accessibilityRole="button"
                      >
                        <Ionicons
                          name="save-outline"
                          size={22}
                          color="#FFFFFF"
                        />

                        <Text style={styles.editButtonText}>
                          {saving ? 'Enregistrement...' : 'Enregistrer'}
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.cancelButton}
                        onPress={cancelEditing}
                        disabled={saving}
                        accessibilityRole="button"
                      >
                        <Text style={styles.cancelButtonText}>
                          Annuler
                        </Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text style={styles.label}>Nom</Text>
                      <Text style={styles.value}>
                        {profile.nom || 'Non renseigné'}
                      </Text>

                      <Text style={styles.label}>Prénom</Text>
                      <Text style={styles.value}>
                        {profile.prenom || 'Non renseigné'}
                      </Text>

                      <Text style={styles.label}>Pseudo</Text>
                      <Text style={styles.value}>
                        {profile.pseudo || 'Non renseigné'}
                      </Text>

                      <Text style={styles.label}>Adresse e-mail</Text>
                      <Text style={styles.value}>
                        {user.email}
                      </Text>

                      <Text style={styles.label}>Téléphone</Text>
                      <Text style={styles.value}>
                        {profile.phone || 'Non renseigné'}
                      </Text>

                      <Pressable
                        style={styles.editButton}
                        onPress={startEditing}
                        disabled={avatarUploading}
                        accessibilityRole="button"
                      >
                        <Ionicons
                          name="create-outline"
                          size={22}
                          color="#FFFFFF"
                        />

                        <Text style={styles.editButtonText}>
                          Modifier mon profil
                        </Text>
                      </Pressable>
                    </>
                  )}
                </>
              ) : (
                <Text>Profil indisponible.</Text>
              )}
              </View>

              <Pressable
                style={styles.editButton}
                onPress={() => navigation.navigate('ChangePassword')}
                disabled={saving || avatarUploading || editing}
                accessibilityRole="button"
                accessibilityLabel="Modifier mon mot de passe"
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={22}
                  color="#FFFFFF"
                />

                <Text style={styles.editButtonText}>
                  Modifier mon mot de passe
                </Text>
              </Pressable>

            <Pressable
              style={styles.button}
              onPress={logout}
              disabled={saving || avatarUploading}
              accessibilityRole="button"
            >
              <Ionicons
                name="log-out-outline"
                size={24}
                color="#FFDF00"
              />

              <Text style={styles.buttonText}>
                Se déconnecter
              </Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.welcome}>
            Vous n'êtes pas connecté.
          </Text>
        )}

        {message !== '' && (
          <View
            style={[
              styles.messageBox,
              messageType === 'error'
                ? styles.errorBox
                : styles.successBox,
            ]}
            accessibilityLiveRegion="polite"
          >
            <Ionicons
              name={
                messageType === 'error'
                  ? 'alert-circle-outline'
                  : 'checkmark-circle-outline'
              }
              size={26}
              color={
                messageType === 'error'
                  ? '#B91C1C'
                  : '#185C36'
              }
            />

            <Text
              style={[
                styles.message,
                messageType === 'error'
                  ? styles.errorText
                  : styles.successText,
              ]}
            >
              {message}
            </Text>
          </View>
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
    flexGrow: 1,
    alignItems: 'center',
    padding: 25,
    paddingTop: 40,
    gap: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#185C36',
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 450,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#185C36',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#555555',
    marginTop: 12,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 5,
  },
  button: {
    backgroundColor: '#000000',
    borderRadius: 10,
    padding: 15,
    width: '100%',
    maxWidth: 300,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#FFDF00',
    fontSize: 20,
    fontWeight: 'bold',
  },
 message: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageBox: {
    width: '100%',
    maxWidth: 450,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  successBox: {
    backgroundColor: '#E8F5E9',
    borderColor: '#185C36',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderColor: '#B91C1C',
  },
  successText: {
    color: '#185C36',
  },
  errorText: {
    color: '#B91C1C',
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
    marginTop: 8,
  },
  editButton: {
    backgroundColor: '#185C36',
    borderRadius: 10,
    padding: 15,
    marginTop: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#185C36',
    borderRadius: 10,
    padding: 15,
    marginTop: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#185C36',
    fontSize: 17,
    fontWeight: 'bold',
  },
  avatarContainer: {
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#185C36',
    backgroundColor: '#FFFFFF',
  },

  avatarButton: {
    backgroundColor: '#185C36',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  avatarButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  removeAvatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },

  removeAvatarText: {
    color: '#B91C1C',
    fontSize: 16,
    fontWeight: 'bold',
  },
});