import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'

const reminderTimes = [
    { minutes: 30, label: '30 minutos' },
    { minutes: 60, label: '1 hora' },
    { minutes: 120, label: '2 horas' },
]

export default function WhatsAppReminderSettings({ barbershopId }: { barbershopId: string }) {
    const [savedMinutes, setSavedMinutes] = useState<number | null>(null)
    const [minutes, setMinutes] = useState<number | null>(null)
    const [saveResult, setSaveResult] = useState<'saved' | 'error' | null>(null)
    const [loadError, setLoadError] = useState(false)
    const [loadingAttempt, setLoadingAttempt] = useState(0)
    const [saving, setSaving] = useState(false)
    const saveInProgress = useRef(false)

    useEffect(() => {
        const controller = new AbortController()

        async function loadReminderTime() {
            const { data, error } = await supabase
                .from('barbershop_whatsapp_reminder_settings')
                .select('lead_minutes')
                .eq('barbershop_id', barbershopId)
                .abortSignal(controller.signal)
                .maybeSingle()

            if (controller.signal.aborted) return

            if (error) {
                setLoadError(true)
                return
            }

            const currentMinutes = data?.lead_minutes ?? 30
            setMinutes(currentMinutes)
            setSavedMinutes(currentMinutes)
        }

        void loadReminderTime()
        return () => controller.abort()
    }, [barbershopId, loadingAttempt])

    async function saveReminderTime(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (minutes === null || minutes === savedMinutes || saveInProgress.current) return

        saveInProgress.current = true
        setSaving(true)
        setSaveResult(null)

        try {
            const { data, error } = await supabase
                .from('barbershop_whatsapp_reminder_settings')
                .upsert({ barbershop_id: barbershopId, lead_minutes: minutes })
                .select('lead_minutes')
                .single()

            if (error) throw error
            setSavedMinutes(data.lead_minutes)
            setMinutes(data.lead_minutes)
            setSaveResult('saved')
        } catch {
            setSaveResult('error')
        } finally {
            saveInProgress.current = false
            setSaving(false)
        }
    }

    return (
        <section className="page-settings-section" aria-labelledby="whatsapp-reminder-title">
            <h2 id="whatsapp-reminder-title">Recordatorios de WhatsApp</h2>
            <p className="page-settings-section-description">
                Esta anticipación se usará cuando se activen los envíos por WhatsApp.
            </p>
            <form onSubmit={saveReminderTime}>
                <div className="page-settings-field">
                    <label htmlFor="whatsapp-reminder-time">Anticipación antes de la cita</label>
                    <select
                        id="whatsapp-reminder-time"
                        value={minutes ?? ''}
                        disabled={minutes === null || saving}
                        onChange={(event) => {
                            setMinutes(Number(event.target.value))
                            setSaveResult(null)
                        }}
                    >
                        {minutes === null && (
                            <option value="">{loadError ? 'Tiempo no disponible' : 'Cargando tiempo…'}</option>
                        )}
                        {reminderTimes.map(({ minutes: option, label }) => (
                            <option key={option} value={option}>{label}</option>
                        ))}
                    </select>
                </div>
                {loadError ? (
                    <>
                        <p role="alert">No pudimos cargar la anticipación.</p>
                        <button
                            type="button"
                            className="page-settings-save"
                            onClick={() => {
                                setLoadError(false)
                                setLoadingAttempt(attempt => attempt + 1)
                            }}
                        >
                            Reintentar
                        </button>
                    </>
                ) : (
                    <button
                        type="submit"
                        className="page-settings-save"
                        disabled={minutes === null || minutes === savedMinutes || saving}
                    >
                        {saving ? 'Guardando…' : 'Guardar anticipación'}
                    </button>
                )}
                {saveResult === 'saved' && <p role="status">Anticipación guardada.</p>}
                {saveResult === 'error' && <p role="alert">No pudimos guardar la anticipación.</p>}
            </form>
        </section>
    )
}
