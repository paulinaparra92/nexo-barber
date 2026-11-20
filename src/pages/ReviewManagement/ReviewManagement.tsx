import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

type ReviewManagementProps = {
    onBack: () => void
}

type Review = {
    id: string
    client_name: string
    rating: number
    comment: string
    status: 'pending' | 'approved' | 'rejected'
    created_at: string
}

function ReviewManagement({ onBack }: ReviewManagementProps) {

    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [processingReviewId, setProcessingReviewId] = useState<string | null>(null)

    useEffect(() => {
        async function loadReviews() {
            setLoading(true)
            setError('')

            const { data, error: fetchError } = await supabase
                .from('barbershop_reviews')
                .select('id, client_name, rating, comment, status, created_at')
                .eq('status', 'pending')
                .order('created_at', { ascending: false })

            if (fetchError) {
                console.error('Error al cargar reseñas:', fetchError)
                setError('No fue posible cargar las reseñas.')
            } else {
                setReviews((data ?? []) as Review[])
            }

            setLoading(false)
        }

        loadReviews()
    }, [])

    async function updateReviewStatus(
        reviewId: string,
        newStatus: 'approved' | 'rejected'
    ) {

        if (processingReviewId !== null) {
            return
        }

        setProcessingReviewId(reviewId)

        const action = newStatus === 'approved' ? 'aprobar' : 'rechazar'

        const confirmed = window.confirm(
            `¿Estás seguro de que deseas ${action} esta reseña?`
        )

        if (!confirmed) {
            setProcessingReviewId(null)
            return
        }
        try {
            const { data, error: updateError } = await supabase
                .from('barbershop_reviews')
                .update({ status: newStatus })
                .eq('id', reviewId)
                .eq('status', 'pending')
                .select('id')

            if (updateError || !data || data.length !== 1) {
                console.error('Error al actualizar reseña:', updateError)
                setError('No fue posible actualizar la reseña.')
                setProcessingReviewId(null)
                return
            }

            setReviews((currentReviews) =>
                currentReviews.filter((review) => review.id !== reviewId)
            )
        } catch (unexpectedError) {
            console.error('Error inesperado al actualizar reseña:', unexpectedError)
            setError('Ocurrió un problema al actualizar la reseña.')
        } finally {
            setProcessingReviewId(null)
        }
    }

    return (
        <div className="review-management">
            <button
                type="button"
                onClick={onBack}
            >
                ← Volver a la agenda
            </button>

            <h1>Administrar reseñas</h1>

            <p>
                Aquí podrás revisar, aprobar o rechazar
                las opiniones de tus clientes.
            </p>

            {loading && (
                <p>Cargando reseñas...</p>
            )}

            {error && (
                <p role="alert">{error}</p>
            )}

            {!loading && !error && reviews.length === 0 && (
                <p>No hay reseñas pendientes de aprobación.</p>
            )}

            {!loading && !error && reviews.map((review) => (
                <div
                    key={review.id}
                    className="review-card"
                >
                    <h3>{review.client_name}</h3>

                    <p>
                        {'⭐'.repeat(review.rating)}
                    </p>

                    <p>{review.comment}</p>

                    <small>
                        {new Date(review.created_at).toLocaleDateString('es-MX')}
                    </small>

                    <p>
                        Estado: Pendiente de aprobación
                    </p>

                    <div className="review-actions">
                        <button
                            type="button"
                            disabled={processingReviewId !== null}
                            onClick={() => updateReviewStatus(review.id, 'approved')}
                        >
                            {processingReviewId === review.id
                                ? 'Procesando...'
                                : '✓ Aprobar'}
                        </button>

                        <button
                            type="button"
                            disabled={processingReviewId !== null}
                            onClick={() => updateReviewStatus(review.id, 'rejected')}
                        >
                            {processingReviewId === review.id
                                ? 'Procesando...'
                                : '✕ Rechazar'}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default ReviewManagement