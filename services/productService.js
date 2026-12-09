import { supabase } from '../lib/supabase';

export async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('available', true)
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return data.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description || '',
    category: item.category,
    prix: Number(item.price),
    image: item.image_url
      ? { uri: item.image_url }
      : null,
  }));
}