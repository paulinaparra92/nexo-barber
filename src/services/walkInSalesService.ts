import { supabase } from '../lib/supabase'

type WalkInSale = {
  id: string
  barber_id: string
  service_id: string
  client_name: string | null
  whatsapp: string | null
  service_date: string
  service_time: string
}

export async function recordWalkInSale(sale: WalkInSale) {
  const { data, error } = await supabase
    .from('walk_in_sales')
    .upsert(sale, { onConflict: 'id', ignoreDuplicates: true })
    .select('service_date')
    .maybeSingle()

  if (error) throw error
  if (data) return data

  const { data: savedSale, error: readError } = await supabase
    .from('walk_in_sales')
    .select('service_date')
    .eq('id', sale.id)
    .eq('barber_id', sale.barber_id)
    .single()

  if (readError) throw readError
  return savedSale
}

export async function getWalkInSalesByDate(barberId: string, date: string) {
  const { data, error } = await supabase
    .from('walk_in_sales')
    .select('id, client_name, service_name, service_time, price')
    .eq('barber_id', barberId)
    .eq('service_date', date)
    .order('service_time')
    .order('id')

  if (error) throw error
  return data
}
