import { useEffect, useState } from 'react'
import PageContainer from '../../components/layout/PageContainer/PageContainer'
import { supabase } from '../../lib/supabase'
import './ReviewManagement.css'

type ReviewManagementProps = {
    onBack: () => void
}

type Review = {
    id: string
    client_name: string
    rating: number
    comment: string | null
    status: 'pending' | 'approved' | 'rejected'
    created_at: string
}

function ReviewManagement({ onBack }: ReviewManagementProps) {
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [actionError, setActionError] = useState('')
    const [processingReviewId, setProcessingReviewId] = useState<string | null>(null)

    useEffect(() => {
        const controller = new AbortController()

        async function loadReviews() {
            const { data, error: fetchError } = await supabase
                .from('barbershop_reviews')
                .select('id, client_name, rating, comment, status, created_at')
                .eq('status', 'pending')
                .order('created_at', { ascending: false })
                .abortSignal(controller.signal)

            if (controller.signal.aborted) return

            if (fetchError) {
                console.error('Error al cargar reseñas:', fetchError)
                setLoadError(true)
            } else {
                setReviews((data ?? []) as Review[])
            }

            setLoading(false)
        }

        void loadReviews()
        return () => controller.abort()
    }, [])

    async function updateReviewStatus(
        reviewId: string,
        newStatus: 'approved' | 'rejected'
    ) {
        if (processingReviewId !== null) return

        const action = newStatus === 'approved' ? 'aprobar' : 'rechazar'
        if (!window.confirm(`¿Estás seguro de que deseas ${action} esta reseña?`)) return

        setProcessingReviewId(reviewId)
        setActionError('')

        try {
            const { data, error: updateError } = await supabase
                .from('barbershop_reviews')
                .update({ status: newStatus })
                .eq('id', reviewId)
                .eq('status', 'pending')
                .select('id')

            if (updateError || !data || data.length !== 1) {
                console.error('Error al actualizar reseña:', updateError)
                setActionError('No fue posible actualizar la reseña.')
                return
            }

            setReviews((currentReviews) =>
                currentReviews.filter((review) => review.id !== reviewId)
            )
        } catch (unexpectedError) {
            console.error('Error inesperado al actualizar reseña:', unexpectedError)
            setActionError('Ocurrió un problema al actualizar la reseña.')
        } finally {
            setProcessingReviewId(null)
        }
    }

    return (
        <PageContainer>
            <div className="review-management">
                <button
                    type="button"
                    className="review-management-back"
                    onClick={onBack}
                >
                    <span aria-hidden="true">←</span> Volver a la agenda
                </button>

                <header className="review-management-heading">
                    <h1>Administrar reseñas</h1>
                    <p>Revisa, aprueba o rechaza las opiniones de tus clientes.</p>
                </header>

                {loading && (
                    <p className="review-management-state review-management-surface" role="status">
                        Cargando reseñas…
                    </p>
                )}

                {loadError && (
                    <p className="review-management-error" role="alert">
                        No fue posible cargar las reseñas.
                    </p>
                )}

                {actionError && (
                    <p className="review-management-error" role="alert">{actionError}</p>
                )}

                {!loading && !loadError && reviews.length === 0 && (
                    <div className="review-management-state review-management-surface" role="status">
                        <span className="review-management-empty-icon" aria-hidden="true">☆</span>
                        <p>No hay reseñas pendientes de aprobación.</p>
                    </div>
                )}

                {reviews.length > 0 && (
                    <section className="review-management-list" aria-labelledby="pending-reviews">
                        <h2 id="pending-reviews">Pendientes de aprobación</h2>
                        {reviews.map((review) => (
                            <article key={review.id} className="review-management-card review-management-surface">
                                <header className="review-management-card-heading">
                                    <h3>{review.client_name}</h3>
                                    <time dateTime={review.created_at}>
                                        {new Date(review.created_at).toLocaleDateString('es-MX', { dateStyle: 'medium' })}
                                    </time>
                                </header>

                                <span
                                    className="review-management-rating"
                                    role="img"
                                    aria-label={`Calificación de ${review.rating} de 5`}
                                >
                                    {Array.from({ length: 5 }, (_, index) => index < review.rating ? '★' : '☆').join('')}
                                </span>

                                {review.comment?.trim() && <p className="review-management-comment">{review.comment}</p>}

                                <div className="review-management-actions" aria-busy={processingReviewId === review.id}>
                                    <button
                                        type="button"
                                        className="review-management-approve"
                                        disabled={processingReviewId !== null}
                                        onClick={() => updateReviewStatus(review.id, 'approved')}
                                    >
                                        Aprobar
                                    </button>
                                    <button
                                        type="button"
                                        className="review-management-reject"
                                        disabled={processingReviewId !== null}
                                        onClick={() => updateReviewStatus(review.id, 'rejected')}
                                    >
                                        Rechazar
                                    </button>
                                    {processingReviewId === review.id && (
                                        <span className="review-management-processing" role="status">Guardando decisión…</span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </PageContainer>
    )
}

export default ReviewManagement
