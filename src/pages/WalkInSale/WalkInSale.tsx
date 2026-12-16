import { useEffect, useRef, useState, type FormEvent } from 'react'
import PageContainer from '../../components/layout/PageContainer/PageContainer'
import { getActiveServices } from '../../services/serviceService'
import { getBarberServiceConfigs } from '../../services/barberServiceConfig'
import { findClientByWhatsapp } from '../../services/clientService'
import { recordWalkInSale } from '../../services/walkInSalesService'
import { getBookingClock, isFutureBookingSlot, useBookingClock } from '../../utils/bookingTime'
import '../NewAppointment/NewAppointment.css'
import './WalkInSale.css'

type WalkInSaleProps = {
  barberId: string
  barberName: string
  clientLookupBarberIds: string[]
  initialDate: string
  onBack: () => void
  onSaved: (date: string) => void
}

function WalkInSale({
  barberId,
  barberName,
  clientLookupBarberIds,
  initialDate,
  onBack,
  onSaved,
}: WalkInSaleProps) {
  const clock = useBookingClock()
  const [recordId] = useState(() => crypto.randomUUID())
  const [date, setDate] = useState(() => {
    const today = getBookingClock().date
    return initialDate <= today ? initialDate : today
  })
  const [time, setTime] = useState(() => getBookingClock().time)
  const [catalog, setCatalog] = useState<{ id: string; name: string; price: number | null }[] | null>(null)
  const [serviceId, setServiceId] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [clientName, setClientName] = useState('')
  const [lookupPending, setLookupPending] = useState(false)
  const [lookupError, setLookupError] = useState(false)
  const lookupRevision = useRef(0)
  const [saving, setSaving] = useState(false)
  const saveInProgress = useRef(false)
  const [error, setError] = useState('')
  const selectedService = catalog?.find(({ id }) => id === serviceId)

  useEffect(() => {
    let current = true

    Promise.all([getActiveServices(), getBarberServiceConfigs(barberId)])
      .then(([services, configs]) => {
        if (!current) return
        const overrides = new Map(configs.map(config => [config.service_id, config.price_override]))
        setCatalog(services.map(service => ({
          id: service.id,
          name: service.name,
          price: overrides.get(service.id) ?? service.price,
        })))
      })

    return () => { current = false }
  }, [barberId])

  async function lookupClient() {
    const phone = whatsapp.trim()
    if (!phone || clientName.trim()) return

    const revision = ++lookupRevision.current
    setLookupPending(true)
    setLookupError(false)
    try {
      const client = await findClientByWhatsapp(phone, clientLookupBarberIds)
      if (revision === lookupRevision.current && client) setClientName(client.client_name)
    } catch {
      if (revision === lookupRevision.current) setLookupError(true)
    } finally {
      if (revision === lookupRevision.current) setLookupPending(false)
    }
  }

  function resetLookup() {
    lookupRevision.current++
    setLookupPending(false)
    setLookupError(false)
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saveInProgress.current || lookupPending) return
    setError('')

    if (!selectedService || selectedService.price == null || !date || !time) {
      setError('Selecciona un servicio con precio e indica la fecha y la hora.')
      return
    }

    if (isFutureBookingSlot(date, time)) {
      setError('Indica la fecha y la hora en que se realizó el servicio.')
      return
    }

    saveInProgress.current = true
    setSaving(true)

    try {
      const phone = whatsapp.trim()
      let name = clientName.trim()
      if (phone && !name && !lookupError) {
        const client = await findClientByWhatsapp(phone, clientLookupBarberIds).catch(() => null)
        name = client?.client_name?.trim() ?? ''
      }

      const sale = await recordWalkInSale({
        id: recordId,
        barber_id: barberId,
        service_id: serviceId,
        client_name: name || null,
        whatsapp: phone || null,
        service_date: date,
        service_time: time,
      })
      onSaved(sale.service_date)
    } catch {
      setError('No pudimos verificar que se guardó el servicio. Vuelve a intentar.')
    } finally {
      saveInProgress.current = false
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <main className="page new-appointment-page">
        <div className="new-appointment-card">
          <button className="back-button" type="button" onClick={onBack} disabled={saving}>
            ← Volver a la agenda
          </button>
          <header className="new-appointment-header">
            <h1>Registrar servicio sin cita</h1>
            <p>{barberName}</p>
          </header>

          <form onSubmit={saveService}>
            <fieldset className="walk-in-fields" disabled={saving}>
              <label htmlFor="walk-in-whatsapp">WhatsApp (opcional)</label>
              <input
                id="walk-in-whatsapp"
                type="tel"
                value={whatsapp}
                placeholder="Ej. 6251234567"
                onChange={(event) => {
                  resetLookup()
                  setWhatsapp(event.target.value)
                  setClientName('')
                }}
                onBlur={lookupClient}
              />
              {lookupPending && <p role="status">Buscando cliente…</p>}
              {lookupError && <p role="status">No pudimos buscar el cliente. Puedes escribir su nombre.</p>}

              <label htmlFor="walk-in-client">Nombre del cliente (opcional)</label>
              <input
                id="walk-in-client"
                value={clientName}
                onChange={(event) => {
                  resetLookup()
                  setClientName(event.target.value)
                }}
              />

              <label htmlFor="walk-in-service">Servicio</label>
              <select
                id="walk-in-service"
                value={serviceId}
                onChange={(event) => setServiceId(event.target.value)}
                required
              >
                <option value="">{catalog ? 'Selecciona un servicio' : 'Cargando catálogo…'}</option>
                {catalog?.map(service => (
                  <option key={service.id} value={service.id}>{service.name}</option>
                ))}
              </select>
              {catalog?.length === 0 && <p role="status">No hay servicios disponibles en el catálogo.</p>}
              {selectedService && (
                <p>{selectedService.price == null ? 'Servicio sin precio configurado' : <>Precio <strong>${selectedService.price}</strong></>}</p>
              )}

              <div className="date-time-row">
                <div>
                  <label htmlFor="walk-in-date">Fecha</label>
                  <input
                    id="walk-in-date"
                    type="date"
                    required
                    max={clock.date}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="walk-in-time">Hora</label>
                  <input
                    id="walk-in-time"
                    type="time"
                    required
                    max={date === clock.date ? clock.time : undefined}
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                  />
                </div>
              </div>

              {error && <p className="booking-form-error" role="alert">{error}</p>}
              <button
                type="submit"
                className="save-appointment-button"
                disabled={saving || lookupPending || selectedService?.price == null}
              >
                {saving ? 'Guardando…' : 'Guardar servicio'}
              </button>
            </fieldset>
          </form>
        </div>
      </main>
    </PageContainer>
  )
}

export default WalkInSale
