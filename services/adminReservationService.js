import { supabase } from '../lib/supabase';

// Récupérer les réservations
export async function getAdminReservations() {
  const { data, error } = await supabase
    .from('reservations')
    .select('*');

  if (error) {
    throw error;
  }

  return data || [];
}

// Modifier le statut avec la fonction SQL
export async function updateReservationStatus(id, status) {
  const allowedStatuses = [
    'pending',
    'confirmed',
    'completed',
    'cancelled'
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error('Statut invalide.');
  }

  const { error } = await supabase.rpc(
    'admin_update_reservation_status',
    {
      p_reservation_id: id,
      p_status: status
    }
  );

  if (error) {
    throw error;
  }
}

// Synchronisation Realtime
export function subscribeToReservations(onChange) {
  const channel = supabase
    .channel('admin-reservations')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'reservations'
      },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
