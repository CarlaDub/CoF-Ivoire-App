import { supabase } from '../lib/supabase';

// Enregistrer une commande
export async function createOrder({
  fullName,
  phone,
  orderType,
  deliveryAddress,
  items,
}) {
  const { data, error } = await supabase.rpc(
    'create_order',
    {
      p_full_name: fullName,
      p_phone: phone,
      p_order_type: orderType,
      p_delivery_address: deliveryAddress || null,
      p_items: items,
    }
  );

  if (error) {
    throw error;
  }

  return data;
}

// Récupérer une commande
export async function getOrderById(orderId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      order_type,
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

  if (error) {
    throw error;
  }

  return data;
}

// Récupérer les commandes du client connecté
export async function getMyOrders() {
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
    .from('orders')
    .select(`
      id,
      order_type,
      total,
      status,
      created_at,
      order_items (
        id,
        quantity
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}
