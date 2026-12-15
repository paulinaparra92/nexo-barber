import { useEffect, useRef, useState } from 'react'

export type LandingReview = {
    id: string
    client_name: string
    rating: number
    comment: string
}

const reduceMotion = '(prefers-reduced-motion: reduce)'
const interactionPause = 5000

function ReviewCard({ review }: { review: LandingReview }) {
    return (
        <li className="barbershop-review-card">
            <span className="barbershop-review-stars" role="img" aria-label={`${review.rating} de 5 estrellas`}>
                {'★'.repeat(review.rating)}
            </span>
            <blockquote className="barbershop-review-quote">
                “{review.comment}”
            </blockquote>
            <p className="barbershop-review-author">
                <strong>{review.client_name}</strong>
            </p>
        </li>
    )
}

export default function LandingReviewCarousel({ reviews }: { reviews: LandingReview[] }) {
    const viewportRef = useRef<HTMLDivElement>(null)
    const firstListRef = useRef<HTMLUListElement>(null)
    const repeatListRef = useRef<HTMLUListElement>(null)
    const mouseDrag = useRef<{ id: number, x: number, scroll: number } | null>(null)
    const interacting = useRef(false)
    const mouseOver = useRef(false)
    const resumeAt = useRef(0)
    const [overflowing, setOverflowing] = useState(false)
    const [inView, setInView] = useState(false)
    const [playing, setPlaying] = useState(true)
    const [reduced, setReduced] = useState(() => window.matchMedia(reduceMotion).matches)

    useEffect(() => {
        const preference = window.matchMedia(reduceMotion)
        const updatePreference = () => setReduced(preference.matches)
        preference.addEventListener('change', updatePreference)
        return () => preference.removeEventListener('change', updatePreference)
    }, [])

    useEffect(() => {
        const viewport = viewportRef.current
        const firstList = firstListRef.current
        if (!viewport || !firstList) return

        const resize = new ResizeObserver(() => {
            setOverflowing(firstList.getBoundingClientRect().width > viewport.clientWidth + 1)
        })
        resize.observe(firstList)
        resize.observe(viewport)

        const visibility = new IntersectionObserver(([entry]) => {
            setInView(entry.isIntersecting)
        })
        visibility.observe(viewport)

        return () => {
            resize.disconnect()
            visibility.disconnect()
        }
    }, [])

    useEffect(() => {
        const viewport = viewportRef.current
        const firstList = firstListRef.current
        const repeat = repeatListRef.current
        if (!playing || reduced || !inView || !viewport || !firstList || !repeat) return

        let frame: number
        let lastTime = 0
        let lastScroll = viewport.scrollLeft
        let remainder = 0
        let cycleWidth = 0
        const measure = () => {
            cycleWidth = repeat.offsetLeft - firstList.offsetLeft
        }
        const resize = new ResizeObserver(measure)
        resize.observe(firstList)
        measure()

        function advance(time: number) {
            if (!viewport) return
            const current = viewport.scrollLeft
            if (Math.abs(current - lastScroll) > 1) resumeAt.current = time + interactionPause
            lastScroll = current

            const paused = document.hidden || interacting.current || mouseOver.current ||
                viewport.matches(':focus-visible') || time < resumeAt.current
            if (!paused && lastTime && cycleWidth > 0) {
                remainder += Math.min(time - lastTime, 50) * 0.023
                const pixels = Math.floor(remainder)
                if (pixels) {
                    remainder -= pixels
                    viewport.scrollLeft = (current + pixels) % cycleWidth
                    lastScroll = viewport.scrollLeft
                }
            }

            lastTime = time
            frame = requestAnimationFrame(advance)
        }

        frame = requestAnimationFrame(advance)
        return () => {
            cancelAnimationFrame(frame)
            resize.disconnect()
        }
    }, [playing, reduced, inView, overflowing])

    function resumeLater() {
        resumeAt.current = performance.now() + interactionPause
    }

    function endInteraction() {
        mouseDrag.current = null
        interacting.current = false
        resumeLater()
    }

    return (
        <>
            <div
                className="barbershop-review-viewport"
                ref={viewportRef}
                role="region"
                aria-label="Reseñas de clientes"
                tabIndex={overflowing ? 0 : undefined}
                onPointerEnter={(event) => { mouseOver.current = event.pointerType === 'mouse' }}
                onPointerLeave={() => { mouseOver.current = false }}
                onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0 || !overflowing) return
                    interacting.current = true
                    if (event.pointerType !== 'mouse') return
                    event.preventDefault()
                    mouseDrag.current = { id: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft }
                    event.currentTarget.setPointerCapture(event.pointerId)
                }}
                onPointerMove={(event) => {
                    const drag = mouseDrag.current
                    if (!drag || drag.id !== event.pointerId) return
                    event.currentTarget.scrollLeft = drag.scroll + drag.x - event.clientX
                }}
                onPointerUp={endInteraction}
                onPointerCancel={endInteraction}
                onLostPointerCapture={endInteraction}
                onWheel={resumeLater}
            >
                <div className="barbershop-review-track">
                    <ul className="barbershop-review-list" ref={firstListRef}>
                        {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
                    </ul>
                    {overflowing && !reduced && (
                        <ul className="barbershop-review-list" ref={repeatListRef} aria-hidden="true">
                            {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
                        </ul>
                    )}
                </div>
            </div>
            {overflowing && !reduced && (
                <button
                    type="button"
                    className="barbershop-review-motion"
                    onClick={() => {
                        resumeAt.current = 0
                        setPlaying((current) => !current)
                    }}
                >
                    {playing ? 'Pausar movimiento' : 'Reanudar movimiento'}
                </button>
            )}
        </>
    )
}
