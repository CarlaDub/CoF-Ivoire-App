
import { supabase } from '../lib/supabase';

export async function changePassword(
  currentPassword,
  newPassword
) {
  if (!currentPassword || !newPassword) {
    throw new Error('Veuillez remplir tous les champs.');
  }

  if (newPassword.length < 8) {
    throw new Error(
      'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    );
  }

  if (currentPassword === newPassword) {
    throw new Error(
      'Choisissez un mot de passe différent.'
    );
  }

  // Vérifier et modifier le mot de passe
  const { error } = await supabase.auth.updateUser({
    current_password: currentPassword,
    password: newPassword,
  });

  if (error) {
    throw error;
  }

  return true;
}
