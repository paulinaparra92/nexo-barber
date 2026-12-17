import type { WhatsAppConfirmationStatus } from '../../../types/appointment'
import './AppointmentCard.css'

type AppointmentCardProps = {
  id: string
  time: string
  client: string
  service: string
  price: number
  status: string
  whatsAppConfirmation?: WhatsAppConfirmationStatus
  onClick: (id: string) => void
}
const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)

  const period = hours >= 12 ? 'PM' : 'AM'
  const formattedHour = hours % 12 || 12

  return `${formattedHour}:${minutes
    .toString()
    .padStart(2, '0')} ${period}`
}
function AppointmentCard({
  id,
  time,
  client,
  service,
  price,
  status,
  whatsAppConfirmation,
  onClick,
}: AppointmentCardProps) {
  return (
    <div
      className="appointment-card"
      onClick={() => onClick(id)}
    >

      <div className="appointment-time">
        {formatTime(time)}
      </div>

      <div className="appointment-content">
        <h3>{client}</h3>
        <p>{service}</p>
      </div>

      <span className={`appointment-status ${status}`}>
        {status === 'completed'
          ? 'Finalizada'
          : status === 'cancelled'
            ? 'Cancelada'
            : 'Confirmada'}
      </span>

      <strong className="appointment-price">
        ${price}
      </strong>

      {status === 'confirmed' && whatsAppConfirmation && (
        <span className={`appointment-whatsapp-confirmation ${whatsAppConfirmation}`}>
          {whatsAppConfirmation === 'confirmed' ? 'Confirmada por el cliente' : 'Pendiente de confirmar'}
        </span>
      )}

    </div>
  )
}

export default AppointmentCard