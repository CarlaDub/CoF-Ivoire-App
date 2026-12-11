import { supabase } from '../lib/supabase';

export async function getProfile(userId) {
  if (!userId) {
    throw new Error('Utilisateur non connecté.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, nom, prenom, pseudo, phone, avatar_url')
    .eq('id', userId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateProfile(userId, profile) {
  if (!userId) {
    throw new Error('Utilisateur non connecté.');
  }

  const nom = profile.nom.trim();
  const prenom = profile.prenom.trim();
  const pseudo = profile.pseudo.trim();
  const phone = profile.phone.trim();

  if (!nom || !prenom || !pseudo) {
    throw new Error(
      'Veuillez remplir les champs obligatoires.'
    );
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      nom,
      prenom,
      pseudo,
      phone: phone || null,
      full_name: `${prenom} ${nom}`,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('id, nom, prenom, pseudo, phone, avatar_url')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateAvatar(userId, filePath) {
  if (!userId) {
    throw new Error('Utilisateur non connecté.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      avatar_url: filePath,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('id, nom, prenom, pseudo, phone, avatar_url')
    .single();

  if (error) {
    throw error;
  }

  return data;
}
