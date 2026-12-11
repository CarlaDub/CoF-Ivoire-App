
import { supabase } from '../lib/supabase';
import { Platform } from 'react-native';
import { File } from 'expo-file-system';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// Vérifier la signature du fichier
function isValidImage(arrayBuffer, mimeType) {
  const bytes = new Uint8Array(arrayBuffer);

  if (mimeType === 'image/jpeg') {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === 'image/png') {
    const signature = [
      137, 80, 78, 71, 13, 10, 26, 10,
    ];

    return signature.every(
      (value, index) => bytes[index] === value
    );
  }

  if (mimeType === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 82 &&
      bytes[1] === 73 &&
      bytes[2] === 70 &&
      bytes[3] === 70 &&
      bytes[8] === 87 &&
      bytes[9] === 69 &&
      bytes[10] === 66 &&
      bytes[11] === 80
    );
  }

  return false;
}

// Ajouter une photo
export async function uploadAvatar(userId, asset) {
  if (!userId || !asset?.uri) {
    throw new Error('Photo ou utilisateur invalide.');
  }

  const mimeType = asset.mimeType || asset.file?.type;
  const extension = ALLOWED_TYPES[mimeType];

  if (!extension) {
    throw new Error('Format de photo non autorisé.');
  }

  if (asset.fileSize > MAX_FILE_SIZE) {
    throw new Error('La photo dépasse 5 Mo.');
  }

  let arrayBuffer;

  // Lecture sur Web
  if (Platform.OS === 'web') {
    if (asset.file) {
      arrayBuffer = await asset.file.arrayBuffer();
    } else {
      const response = await fetch(asset.uri);

      if (!response.ok) {
        throw new Error('Impossible de lire la photo.');
      }

      arrayBuffer = await response.arrayBuffer();
    }
  } else {
    // Lecture sur Android et iOS
    const file = new File(asset.uri);
    arrayBuffer = await file.arrayBuffer();
  }

  if (arrayBuffer.byteLength === 0) {
    throw new Error('Le fichier est vide.');
  }

  if (arrayBuffer.byteLength > MAX_FILE_SIZE) {
    throw new Error('La photo dépasse 5 Mo.');
  }

  if (!isValidImage(arrayBuffer, mimeType)) {
    throw new Error('Le fichier image est invalide.');
  }

  // Créer un nom unique
  const uniqueId = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  const filePath =
    `${userId}/avatar-${uniqueId}.${extension}`;

  const { data, error } = await supabase.storage
    .from('avatars')
    .upload(filePath, arrayBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return data.path;
}

// Créer un lien temporaire
export async function getAvatarUrl(filePath) {
  if (!filePath) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from('avatars')
    .createSignedUrl(filePath, 3600);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

// Supprimer une photo
export async function deleteAvatar(filePath) {
  if (!filePath) {
    return;
  }

  const { error } = await supabase.storage
    .from('avatars')
    .remove([filePath]);

  if (error) {
    throw error;
  }
}
