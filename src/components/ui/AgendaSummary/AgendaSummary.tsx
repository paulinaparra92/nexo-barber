import './AgendaSummary.css'

type AgendaSummaryProps = {
  barberName: string
  appointments: number
  estimatedIncome: number
  completedIncome: number | null
  walkInCount: number
}

function AgendaSummary({
  barberName,
  appointments,
  estimatedIncome,
  completedIncome,
  walkInCount,
}: AgendaSummaryProps) {
  return (
    <section className="agenda-summary">
      <h1>Agenda de {barberName}</h1>
     



      <div className="agenda-summary-info">
        <span>
          {appointments} {appointments === 1 ? 'cita' : 'citas'}
        </span>

        <span className="agenda-summary-dot">·</span>

        <strong>${estimatedIncome} estimados</strong>

        <span className="agenda-summary-dot">·</span>

        <span>{completedIncome === null ? 'Total realizado pendiente' : `$${completedIncome} realizados`}</span>

        {walkInCount > 0 && (
          <>
            <span className="agenda-summary-dot">·</span>
            <span>{walkInCount} {walkInCount === 1 ? 'servicio sin cita' : 'servicios sin cita'}</span>
          </>
        )}
      </div>
    </section>
  )
}

export default AgendaSummary