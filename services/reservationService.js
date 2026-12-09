import { supabase } from '../lib/supabase';

export async function createReservation({
  fullName,
  phone,
  reservationDate,
  reservationTime,
  guests,
  notes,
}) {
  const { data, error } = await supabase.rpc(
    'create_reservation',
    {
      p_full_name: fullName.trim(),
      p_phone: phone.trim(),
      p_reservation_date: reservationDate,
      p_reservation_time: reservationTime,
      p_guests: Number(guests),
      p_notes: notes?.trim() || null,
    }
  );

  if (error) {
    throw error;
  }

  return data;
}

export async function getReservationById(reservationId) {
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('id', reservationId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getMyReservations() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw authError;
  }

  if (!user) {
    throw new Error('Veuillez vous connecter.');
  }

  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}