
import PageContainer from '../../components/layout/PageContainer/PageContainer'
import { useEffect, useRef, useState } from 'react'
import {
  getAppointmentsByDate,
  getWhatsAppConfirmationStatuses,
  type AgendaAppointment,
} from '../../services/barberAgendaService'
import type { WhatsAppConfirmationStatus } from '../../types/appointment'
import AppointmentCard from '../../components/ui/AppointmentCard/AppointmentCard'
import AgendaSummary from '../../components/ui/AgendaSummary/AgendaSummary'
import { getActiveBarbers } from '../../services/barberService'
import './BarberAgenda.css'
import { updateAppointmentStatus } from '../../services/appointmentService'
import { supabase } from '../../lib/supabase'
import { getWalkInSalesByDate } from '../../services/walkInSalesService'
import { getBookingClock } from '../../utils/bookingTime'

type BarberAgendaProps = {
  currentBarberName: string
  currentBarberId: string
  barbershopId: string | null
  canRecordWalkIn: boolean
  initialSelection: { barberId: string; date: string } | null
  onNewWalkIn: (context: {
    barberId: string
    barberName: string
    clientLookupBarberIds: string[]
    date: string
  }) => void
  role: 'partner' | 'barber'
  onNewAppointment: (date: string) => void
  onEditAppointment: (appointmentId: string) => void
}

function BarberAgenda({
  currentBarberName,
  currentBarberId,
  barbershopId,
  canRecordWalkIn,
  initialSelection,
  onNewWalkIn,
  role,
  onNewAppointment,
  onEditAppointment,
}: BarberAgendaProps) {

  const [appointments, setAppointments] = useState<AgendaAppointment[]>([])
  const [whatsAppConfirmations, setWhatsAppConfirmations] = useState<{
    source: AgendaAppointment[]
    statuses: Record<string, WhatsAppConfirmationStatus>
  } | null>(null)
  const confirmationStatuses = whatsAppConfirmations?.source === appointments
    ? whatsAppConfirmations.statuses
    : {}
  const [barbers, setBarbers] = useState<Awaited<ReturnType<typeof getActiveBarbers>>>([])
  const [selectedBarberId, setSelectedBarberId] = useState(initialSelection?.barberId ?? currentBarberId ?? '')
  const selectedBarberName = selectedBarberId === currentBarberId
    ? currentBarberName
    : barbers.find(barber => barber.id === selectedBarberId)?.name ?? ''
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null)
  const [isCreatingReviewInvitation, setIsCreatingReviewInvitation] =
    useState(false)
  const reviewInvitationInProgress = useRef(false)
  const selectedAppointment = appointments.find(
    (appointment) => appointment.id === selectedAppointmentId
  )
  const [selectedDate, setSelectedDate] = useState(() => initialSelection?.date ?? getBookingClock().date)
  const dateInputRef = useRef<HTMLInputElement>(null)
  const agendaKey = `${selectedBarberId}/${selectedDate}`
  const [walkInResult, setWalkInResult] = useState<{
    key: string
    sales: Awaited<ReturnType<typeof getWalkInSalesByDate>> | null
  } | null>(null)
  const walkInSales = walkInResult?.key === agendaKey ? walkInResult.sales ?? [] : []
  const walkInError = walkInResult?.key === agendaKey && walkInResult.sales === null

  useEffect(() => {
    let active = true

    if (role === 'partner') {
      getActiveBarbers(barbershopId ?? undefined).then(data => {
        if (active) setBarbers(data)
      })
    }

    return () => { active = false }
  }, [role, barbershopId])

  useEffect(() => {
    if (!selectedBarberId) return
    let active = true

    getAppointmentsByDate(selectedBarberId, selectedDate).then(data => {
      if (active) setAppointments(data)
    })

    if (canRecordWalkIn) {
      getWalkInSalesByDate(selectedBarberId, selectedDate)
        .then(sales => {
          if (active) setWalkInResult({ key: agendaKey, sales })
        })
        .catch(() => {
          if (active) setWalkInResult({ key: agendaKey, sales: null })
        })
    }

    return () => { active = false }
  }, [agendaKey, selectedBarberId, selectedDate, canRecordWalkIn])

  useEffect(() => {
    const ids = appointments.filter(appointment => appointment.status === 'confirmed').map(appointment => appointment.id)
    if (ids.length === 0) return

    let request: AbortController | undefined
    async function loadConfirmations() {
      request?.abort()
      const controller = new AbortController()
      request = controller
      const statuses = await getWhatsAppConfirmationStatuses(ids, controller.signal)
      if (!controller.signal.aborted) setWhatsAppConfirmations({ source: appointments, statuses })
    }

    void loadConfirmations()
    window.addEventListener('focus', loadConfirmations)
    return () => {
      request?.abort()
      window.removeEventListener('focus', loadConfirmations)
    }
  }, [appointments])

  function selectAgenda(date: string, barberId: string) {
    if (date === selectedDate && barberId === selectedBarberId) return
    setAppointments([])
    setWalkInResult(null)
    setSelectedAppointmentId(null)
    setSelectedDate(date)
    setSelectedBarberId(barberId)
  }

  async function handleCreateReviewInvitation() {
    if (!selectedAppointmentId) return
    if (reviewInvitationInProgress.current) return

    const appointment = appointments.find(
      (item) => item.id === selectedAppointmentId
    )

    if (!appointment || appointment.status !== 'completed') {
      alert('Solo puedes invitar a clientes con citas finalizadas.')
      return
    }

    const phone = String(appointment.whatsapp ?? '').replace(/\D/g, '')

    if (
      phone.length !== 10 &&
      !(phone.length === 12 && phone.startsWith('52'))
    ) {
      alert('Esta cita no tiene un número de WhatsApp válido.')
      return
    }

    reviewInvitationInProgress.current = true
    setIsCreatingReviewInvitation(true)

    const whatsappWindow = window.open('about:blank', '_blank')

    if (!whatsappWindow) {
      reviewInvitationInProgress.current = false
      setIsCreatingReviewInvitation(false)
      alert('El navegador bloqueó WhatsApp. Permite las ventanas emergentes e inténtalo nuevamente.')
      return
    }

    try {
      const { data: token, error } = await supabase.rpc(
        'create_review_invitation',
        {
          p_appointment_id: selectedAppointmentId,
        }
      )

      if (error || typeof token !== 'string') {
        throw error ?? new Error('No se recibió un token válido')
      }

      const reviewUrl =
        `https://inthecut.nexobarber.app/opinion?token=${encodeURIComponent(token)}`

      const fullNumber =
        phone.length === 10 ? `52${phone}` : phone

      const message =
        `¡Hola, ${appointment.client_name}! 💈\n\n` +
        `Gracias por visitarnos en In The Cut.\n\n` +
        `Nos encantaría conocer tu opinión sobre nuestro servicio. ⭐\n\n` +
        `Puedes dejarnos tu reseña aquí:\n${reviewUrl}\n\n` +
        `¡Muchas gracias por tu confianza!`

      const whatsappUrl =
        `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`

      whatsappWindow.location.replace(whatsappUrl)

    } catch (error) {
      whatsappWindow.close()
      console.error('Error al generar invitación:', error)
      alert('No fue posible generar la invitación a reseña.')
    } finally {
      reviewInvitationInProgress.current = false
      setIsCreatingReviewInvitation(false)
    }
  }
  async function handleCompleteAppointment() {
    if (!selectedAppointmentId) return

    const updatedAppointment = await updateAppointmentStatus(
      selectedAppointmentId,
      'completed'
    )

    if (!updatedAppointment) return

    setAppointments((currentAppointments) =>
      currentAppointments.map((appointment) =>
        appointment.id === selectedAppointmentId
          ? updatedAppointment
          : appointment
      )
    )

    setSelectedAppointmentId(null)
  }

  async function handleCancelAppointment() {
    if (!selectedAppointmentId) return

    const updatedAppointment = await updateAppointmentStatus(
      selectedAppointmentId,
      'cancelled'
    )

    if (!updatedAppointment) return

    setAppointments((currentAppointments) =>
      currentAppointments.map((appointment) =>
        appointment.id === selectedAppointmentId
          ? updatedAppointment
          : appointment
      )
    )

    setSelectedAppointmentId(null)
  }

  function openWhatsapp(appointment: AgendaAppointment) {
    const cleanNumber = appointment.whatsapp.replace(/\D/g, '')

    const fullNumber =
      cleanNumber.length === 10
        ? `52${cleanNumber}`
        : cleanNumber

    const formattedDate = new Intl.DateTimeFormat('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(
      new Date(`${appointment.appointment_date}T12:00:00`)
    )

    const formattedTime = formatTime(
      appointment.appointment_time.substring(0, 5)
    )

    const message = `Hola ${appointment.client_name} 👋

Te recordamos tu cita en *In The Cut Barber Studio* 💈

📅 ${formattedDate}
🕐 ${formattedTime}
✂️ ${appointment.barber}

Te recomendamos llegar *10 minutos antes* para poder atenderte puntualmente.

¡Te esperamos!

Síguenos en nuestras redes:
🔗 https://inthecut.nexobarber.app/redes`

    const encodedMessage = encodeURIComponent(message)

    window.open(
      `https://wa.me/${fullNumber}?text=${encodedMessage}`,
      '_blank'
    )
  }

  const activeAppointments = appointments.filter(
    (appointment) => appointment.status !== 'cancelled'
  )

  const estimatedIncome = activeAppointments.reduce(
    (total, appointment) =>
      total + Number(appointment.price ?? 0),
    0
  )

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === 'completed'
  )

  const completedIncome = completedAppointments.reduce(
    (total, appointment) =>
      total + Number(appointment.price ?? 0),
    0
  ) + walkInSales.reduce((total, sale) => total + Number(sale.price), 0)

  const waitingForWalkInSales = canRecordWalkIn && Boolean(selectedBarberId) && walkInResult?.key !== agendaKey

  function formatTime(time: string) {
    const [hours, minutes] = time.split(':').map(Number)

    const period = hours >= 12 ? 'PM' : 'AM'
    const formattedHour = hours % 12 || 12

    return `${formattedHour}:${minutes
      .toString()
      .padStart(2, '0')} ${period}`
  }

  function changeDate(days: number) {
    const currentDate = new Date(`${selectedDate}T12:00:00`)

    currentDate.setDate(
      currentDate.getDate() + days
    )

    const newDate = currentDate
      .toISOString()
      .split('T')[0]

    selectAgenda(newDate, selectedBarberId)
  }

  function formatSelectedDate(date: string) {
    return new Intl.DateTimeFormat('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(`${date}T12:00:00`))
  }







  return (
    <PageContainer>
      <main className="page">



        <AgendaSummary
          barberName={selectedBarberName}
          appointments={activeAppointments.length}
          estimatedIncome={estimatedIncome}
          completedIncome={waitingForWalkInSales || walkInError ? null : completedIncome}
          walkInCount={walkInSales.length}
        />



        <div className="agenda-date-navigation">
          <button
            type="button"
            onClick={() => changeDate(-1)}
          >
            ‹
          </button>

          <div className="agenda-date-picker">
            <button
              type="button"
              onClick={() => {
                dateInputRef.current?.showPicker()
              }}
            >
              {formatSelectedDate(selectedDate)}
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  selectAgenda(e.target.value, selectedBarberId)
                }
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => changeDate(1)}
          >
            ›
          </button>
        </div>


        <div className="agenda-toolbar">
          <div className="agenda-barber-selector">
            {role === 'partner' && (
              <select
                value={selectedBarberId}
                onChange={(e) => selectAgenda(selectedDate, e.target.value)}
              >
                <option value="">Selecciona un barbero</option>

                {barbers.map((barber) => (
                  <option
                    key={barber.id}
                    value={barber.id}
                  >
                    {barber.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="agenda-actions">
            <button
              type="button"
              className="new-appointment-button"
              onClick={() => onNewAppointment(selectedDate)}
            >
              + Nueva cita
            </button>
            {canRecordWalkIn && selectedBarberName && (
              <button
                type="button"
                className="new-appointment-button walk-in-button"
                onClick={() => onNewWalkIn({
                  barberId: selectedBarberId,
                  barberName: selectedBarberName,
                  clientLookupBarberIds: role === 'partner'
                    ? [...new Set([selectedBarberId, ...barbers.map(barber => barber.id)])]
                    : [selectedBarberId],
                  date: selectedDate,
                })}
              >
                + Servicio sin cita
              </button>
            )}
          </div>
        </div>



        {!selectedAppointment && (
          <div className="agenda-list">
            {appointments.length === 0 && (
              <div className="agenda-empty">
                <p>No hay citas para este día.</p>
                <span>
                  Puedes registrar una nueva cita desde el botón de arriba.
                </span>
              </div>
            )}
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                id={appointment.id}
                time={appointment.appointment_time.substring(0, 5)}
                client={appointment.client_name}
                service={appointment.service}
                price={Number(appointment.price ?? 0)}
                status={appointment.status}
                whatsAppConfirmation={confirmationStatuses[appointment.id]}
                onClick={(id) => {
                  setSelectedAppointmentId(id)
                }}
              />
            ))}

          </div>)}


        {!selectedAppointment && walkInError && (
          <p role="status">No se pudieron cargar los servicios sin cita.</p>
        )}

        {!selectedAppointment && walkInSales.length > 0 && (
          <section className="walk-in-history" aria-label="Servicios sin cita">
            <h2>Servicios sin cita</h2>
            <ul>
              {walkInSales.map(sale => (
                <li key={sale.id}>
                  <div>
                    <strong>{sale.client_name ?? 'Cliente sin cita'}</strong>
                    <span>{sale.service_name} · {formatTime(sale.service_time)}</span>
                  </div>
                  <strong>${sale.price}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}

        {selectedAppointment && (
          <div className="appointment-detail">
            <button
              type="button"
              className="detail-back-button"
              onClick={() => setSelectedAppointmentId(null)}
            >
              ← Volver
            </button>

            <h2>{selectedAppointment.client_name}</h2>

            <p>
              <strong>Servicio:</strong>{' '}
              {selectedAppointment.service}
            </p>

            <p>
              <strong>Hora:</strong>{' '}
              {formatTime(
                selectedAppointment.appointment_time.substring(0, 5)
              )}
            </p>

            <p>
              <strong>Precio:</strong>{' '}
              ${Number(selectedAppointment.price ?? 0)}
            </p>

            {selectedAppointment.whatsapp && (
              <p>
                <strong>WhatsApp:</strong>{' '}
                {selectedAppointment.whatsapp}
              </p>
            )}

            <div className="appointment-actions">
              {selectedAppointment.status === 'completed' &&
                selectedAppointment.whatsapp && (
                  <button
                    type="button"
                    className="whatsapp-button"
                    onClick={handleCreateReviewInvitation}
                    disabled={isCreatingReviewInvitation}
                  >
                    {isCreatingReviewInvitation
                      ? 'Generando invitación...'
                      : 'Enviar invitación a reseña'}
                  </button>
                )}
              {selectedAppointment.whatsapp && (
                <button
                  type="button"
                  className="whatsapp-button"
                  onClick={() =>
                    openWhatsapp(selectedAppointment)
                  }
                >
                  Abrir WhatsApp
                </button>
              )}

              {selectedAppointment.status === 'confirmed' && (
                <>
                  <button
                    type="button"
                    className="edit-appointment-button"
                    onClick={() => {
                      onEditAppointment(selectedAppointment.id)
                    }}
                  >
                    Editar cita
                  </button>

                  <button
                    type="button"
                    className="complete-appointment-button"
                    onClick={handleCompleteAppointment}
                  >
                    Finalizar cita
                  </button>

                  <button
                    type="button"
                    className="cancel-appointment-button"
                    onClick={handleCancelAppointment}
                  >
                    Cancelar cita
                  </button>
                </>
              )}
            </div>
          </div>
        )}


      </main>
    </PageContainer>
  )

}

export default BarberAgenda