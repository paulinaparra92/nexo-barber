import { supabase } from '../lib/supabase'
import type { WhatsAppConfirmationStatus } from '../types/appointment'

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
export async function getWhatsAppConfirmationStatuses(
  appointmentIds: string[],
  signal: AbortSignal
): Promise<Record<string, WhatsAppConfirmationStatus>> {
  if (appointmentIds.length === 0) return {}

  const { data, error } = await supabase
    .from('appointment_whatsapp_reminders')
    .select('appointment_id, sent_at, confirmed_at')
    .in('appointment_id', appointmentIds)
    .abortSignal(signal)

  if (error) return {}

  return Object.fromEntries(
    data
      .filter(reminder => reminder.sent_at)
      .map(reminder => [reminder.appointment_id, reminder.confirmed_at ? 'confirmed' : 'pending'])
  )
}
