import { supabase } from '../lib/supabase'

export async function findClientByWhatsapp(
  whatsapp: string,
  barberIds?: string[]
) {
  if (!whatsapp || barberIds?.length === 0) return null

  const appointments = supabase
    .from('appointments')
    .select('client_name, whatsapp')
    .eq('whatsapp', whatsapp)
    .neq('whatsapp', '')

  if (barberIds) appointments.in('barber_id', barberIds)

  const { data, error } = await appointments
    .order('appointment_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Error al buscar cliente:', error)
    if (barberIds) throw error
    return null
  }

  if (data || !barberIds) return data

  const { data: walkInClient, error: walkInError } = await supabase
    .from('walk_in_sales')
    .select('client_name, whatsapp')
    .eq('whatsapp', whatsapp)
    .in('barber_id', barberIds)
    .not('client_name', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (walkInError) throw walkInError
  return walkInClient
}
