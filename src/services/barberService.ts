import { supabase } from '../lib/supabase'

export async function getActiveBarbers(barbershopId?: string) {
  const query = supabase
    .from('barbers')
    .select('id, name, role, notification_email, avatar_url')
    .eq('active', true)

  if (barbershopId) query.eq('barbershop_id', barbershopId)

  const { data, error } = await query.order('name')

  if (error) {
    console.error('Error al cargar barberos:', error)
    return []
  }

  return data
}