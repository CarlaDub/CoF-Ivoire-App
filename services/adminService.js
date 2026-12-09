import { supabase } from '../lib/supabase';

// Vérifier les droits administrateur
export async function checkIsAdmin() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) return false;

  const { data, error } = await supabase.rpc(
    'is_admin'
  );

  if (error) throw error;

  return data === true;
}

// Récupérer les statistiques
export async function getAdminStats() {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    throw new Error('Accès refusé.');
  }

  const results = await Promise.all([
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('reservations')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('available', true),

    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending')
  ]);

  for (const result of results) {
    if (result.error) {
      throw result.error;
    }
  }

  return {
    orders: results[0].count ?? 0,
    reservations: results[1].count ?? 0,
    products: results[2].count ?? 0,
    pendingOrders: results[3].count ?? 0
  };
}

// Récupérer toutes les commandes
export async function getAdminOrders() {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    throw new Error('Accès refusé.');
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      full_name,
      order_type,
      total,
      status,
      created_at,
      order_items (
        id,
        quantity
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
}

// Récupérer les détails d'une commande
export async function getAdminOrderById(orderId) {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    throw new Error('Accès refusé.');
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      full_name,
      email,
      phone,
      order_type,
      delivery_address,
      total,
      status,
      created_at,
      order_items (
        id,
        product_id,
        quantity,
        unit_price,
        subtotal,
        products (
          name
        )
      )
    `)
    .eq('id', orderId)
    .single();

  if (error) throw error;

  return data;
}

// Modifier le statut d'une commande
export async function updateAdminOrderStatus(
  orderId,
  status
) {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    throw new Error('Accès refusé.');
  }

  const { error } = await supabase.rpc(
    'admin_update_order_status',
    {
      p_order_id: orderId,
      p_status: status
    }
  );

  if (error) throw error;
}