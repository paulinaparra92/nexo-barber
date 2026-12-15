import { useEffect, useState } from 'react'
import { publicSupabase, supabase } from '../lib/supabase'

export const IN_THE_CUT_BARBERSHOP_ID = '1ffea225-f2f8-4db7-9124-2859c7f8b97f'
export const IN_THE_CUT_NAME = 'In The Cut Barber Studio'

export type BarbershopDetails = {
  name: string
  logo_url: string | null
  description: string | null
  address: string | null
  whatsapp: string | null
  instagram_url: string | null
  facebook_url?: string | null
  tiktok_url?: string | null
}

export function useBarbershopDetails(
  barbershopId?: string | null,
  { revision = 0, staff = false, includeStaffSocialLinks = false } = {}
) {
  const [result, setResult] = useState<{
    id: string
    staff: boolean
    details: BarbershopDetails | null
  } | null>(null)

  useEffect(() => {
    if (!barbershopId) return
    const id = barbershopId
    const controller = new AbortController()

    async function loadDetails() {
      const client = staff ? supabase : publicSupabase
      const { data, error } = await client
        .from('barbershops')
        .select('name, logo_url, description, address, whatsapp, instagram_url')
        .eq('id', id)
        .abortSignal(controller.signal)
        .maybeSingle()

      if (controller.signal.aborted) return
      if (error) console.error('Error al cargar los datos de la barbería:', error)
      setResult({ id, staff, details: data })

      if (!data || !includeStaffSocialLinks) return
      const { data: social } = await supabase
        .from('barbershops')
        .select('facebook_url, tiktok_url')
        .eq('id', id)
        .abortSignal(controller.signal)
        .maybeSingle()

      if (!controller.signal.aborted && social) {
        setResult({ id, staff, details: { ...data, ...social } })
      }
    }

    void loadDetails()
    return () => controller.abort()
  }, [barbershopId, revision, staff, includeStaffSocialLinks])

  return result && result.id === barbershopId && result.staff === staff ? result.details : null
}
