import { supabase } from '../lib/supabase'

export type AgendaAppointment = {
  id: string
  appointment_date: string
  appointment_time: string
  client_name: string
  whatsapp: string
  service: string
  barber: string
  price: number | null
  status: string
}

export async function getAppointmentsByDate(
  barberId: string,
  appointmentDate: string
): Promise<AgendaAppointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, appointment_date, appointment_time, client_name, whatsapp, service, barber, price, status')
    .eq('barber_id', barberId)
    .eq('appointment_date', appointmentDate)
    .order('appointment_time')

  if (error) {
    console.error('Error al cargar agenda:', error)
    return []
  }

  return data
}