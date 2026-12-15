import './BarbershopLanding.css'
import LandingReviewCarousel, { type LandingReview } from './LandingReviewCarousel'
import BarbershopLogo from '../../components/ui/BarbershopLogo'


import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { IN_THE_CUT_BARBERSHOP_ID, IN_THE_CUT_NAME, useBarbershopDetails } from '../../hooks/useBarbershopDetails'


type LandingBarber = {
    id: string
    name: string
    avatar_url: string | null
}
type LandingWork = {
    id: string
    media_url: string
    media_type: 'image' | 'video'
    sort_order: number
}
export default function BarbershopLanding() {

    const landingRef = useRef<HTMLElement>(null)
    const [barbers, setBarbers] = useState<LandingBarber[]>([])
    const [landingWorks, setLandingWorks] = useState<LandingWork[]>([])
    const [landingReviews, setLandingReviews] = useState<LandingReview[]>([])
    const shop = useBarbershopDetails(IN_THE_CUT_BARBERSHOP_ID)
    const shopName = shop?.name || IN_THE_CUT_NAME
    const shopDescription = shop?.description || 'Barbería, estilo y atención personalizada en un solo lugar.'
    const shopAddress = shop?.address || 'Cd. Cuauhtémoc, Chihuahua'

    useEffect(() => {
        const sections = landingRef.current?.querySelectorAll('[data-landing-reveal]')
        if (!sections || typeof IntersectionObserver === 'undefined') return

        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.setAttribute('data-visible', '')
                    observer.unobserve(entry.target)
                }
            }
        }, { threshold: 0.08 })

        sections.forEach((section) => observer.observe(section))
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const loadLandingWorks = async () => {
            const { data, error } = await supabase
                .from('barbershop_gallery')
                .select('id, media_url, media_type, sort_order')
                .eq(
                    'barbershop_id',
                    IN_THE_CUT_BARBERSHOP_ID
                )
                .eq('active', true)
                .eq('show_on_landing', true)
                .order('sort_order', { ascending: true })
                .limit(3)

            if (error) {
                console.error('Error loading landing works:', error)
                return
            }

            setLandingWorks((data ?? []) as LandingWork[])
        }

        loadLandingWorks()
    }, [])

    useEffect(() => {
        async function loadLandingReviews() {
            const { data, error } = await supabase
                .from('barbershop_reviews')
                .select('id, client_name, rating, comment')
                .eq('barbershop_id', IN_THE_CUT_BARBERSHOP_ID)
                .eq('status', 'approved')
                .order('created_at', { ascending: false })
                .order('id', { ascending: false })
                .limit(10)

            if (error) {
                console.error('Error al cargar opiniones:', error)
                return
            }

            setLandingReviews(data ?? [])
        }

        loadLandingReviews()
    }, [])

    useEffect(() => {
        const loadBarbers = async () => {
            const { data, error } = await supabase
                .from('barbers')
                .select('id, name, avatar_url')
                .eq('active', true)
                .eq('show_on_landing', true)
                .order('name')

            if (error) {
                console.error('Error loading landing barbers:', error)
                return
            }

            setBarbers(data ?? [])
        }

        loadBarbers()
    }, [])

    const whatsappNumber = (shop?.whatsapp || '').replace(/\D/g, '')

    const whatsappLink = whatsappNumber
        ? `https://wa.me/${whatsappNumber.length === 10
            ? `52${whatsappNumber}`
            : whatsappNumber
        }`
        : null

    return (
        <main className="barbershop-landing itc-page" ref={landingRef}>
            <section className="barbershop-hero">
                <div className="barbershop-hero-brand">
                    <BarbershopLogo
                        logoUrl={shop?.logo_url}
                        showNameWhenMissing
                        name={shopName}
                        className="barbershop-hero-logo"
                    />
                </div>
                <div className="barbershop-hero-copy">
                    <p className="barbershop-hero-location">
                        {shopAddress}
                    </p>

                    <h1 className="barbershop-hero-title">
                        Tu estilo.
                        <br />
                        Tu espacio.
                    </h1>

                    <p className="barbershop-hero-text">
                        {shopDescription}
                    </p>

                    <a className="barbershop-hero-button itc-primary-action" href="/reservar">
                        RESERVAR CITA
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </section>


            <section className="barbershop-work" data-landing-reveal>
                <span className="barbershop-section-eyebrow">
                    NUESTRO TRABAJO
                </span>

                <h2 className="barbershop-section-title">
                    El resultado habla por nosotros.
                </h2>

                <p className="barbershop-section-text">
                    Conoce algunos de nuestros trabajos y encuentra inspiración para tu próximo estilo.
                </p>

                <div className="barbershop-work-grid">
                    {landingWorks.map((item, index) => (
                        <div
                            key={item.id}
                            className={`barbershop-work-item ${index === 0
                                ? 'barbershop-work-featured'
                                : ''
                                }`}
                        >
                            {item.media_type === 'video' ? (
                                <video
                                    src={item.media_url}
                                    className="barbershop-work-media"
                                    muted
                                    loop
                                    autoPlay
                                    playsInline
                                />
                            ) : (
                                <img
                                    src={item.media_url}
                                    className="barbershop-work-media"
                                    alt="Trabajo realizado en In The Cut"
                                    loading="lazy"
                                />
                            )}
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    className="barbershop-work-more"
                    onClick={() => {
                        window.location.href = '/trabajos'
                    }}
                >
                    Ver más trabajos
                    <span aria-hidden="true">→</span>
                </button>


            </section>

            <section className="barbershop-reviews" data-landing-reveal>
                <span className="barbershop-section-eyebrow">
                    OPINIONES
                </span>

                <h2 className="barbershop-section-title">
                    Lo que dicen nuestros clientes.
                </h2>

                <p className="barbershop-section-text">
                    Experiencias reales de quienes ya forman parte de In The Cut.
                </p>

                {landingReviews.length === 0 && (
                    <p className="barbershop-section-text">
                        Próximamente compartiremos las experiencias de nuestros clientes.
                    </p>
                )}
                {landingReviews.length > 0 && (
                    <LandingReviewCarousel reviews={landingReviews} />
                )}
                <p className="barbershop-section-text">
                    ¿Ya nos visitaste? Después de tu cita podrás recibir
                    una invitación para compartir tu experiencia.
                </p>
            </section>

            <section className="barbershop-team" data-landing-reveal>
                <span className="barbershop-section-eyebrow">
                    NUESTRO EQUIPO
                </span>

                <h2 className="barbershop-section-title">
                    Conoce a nuestros barberos.
                </h2>

                <p className="barbershop-section-text">
                    Elige con quién quieres reservar tu próxima cita.
                </p>

                <div className="barbershop-team-grid">
                    {barbers.map((barber) => (
                        <article
                            key={barber.id}
                            className="barbershop-barber-card"
                        >
                            <div className="barbershop-barber-photo">
                                {barber.avatar_url ? (
                                    <img
                                        src={barber.avatar_url}
                                        alt={barber.name}
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="barbershop-barber-placeholder">
                                        <span>
                                            {barber.name
                                                .split(' ')
                                                .slice(0, 2)
                                                .map((word) => word.charAt(0))
                                                .join('')
                                                .toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="barbershop-barber-info">
                                <div>
                                    <span className="barbershop-barber-label">
                                        BARBERO
                                    </span>

                                    <h3>{barber.name}</h3>
                                </div>

                                <button
                                    type="button"
                                    className="barbershop-barber-book"
                                    onClick={() => {
                                        window.location.href = '/reservar'
                                    }}
                                >
                                    Reservar
                                    <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="barbershop-contact" data-landing-reveal>
                <span className="barbershop-section-eyebrow">
                    VISÍTANOS
                </span>

                <h2 className="barbershop-section-title">
                    Nos vemos en la barbería.
                </h2>

                <p className="barbershop-section-text">
                    {shopAddress}
                </p>
                <div className="barbershop-contact-links">
                    {whatsappLink && (
                        <button
                            type="button"
                            onClick={() => {
                                window.open(whatsappLink, '_blank', 'noopener,noreferrer')
                            }}
                        >
                            WhatsApp
                            <span aria-hidden="true">↗</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            window.location.href = '/redes'
                        }}
                    >
                        Redes y contacto
                        <span aria-hidden="true">↗</span>
                    </button>
                </div>
            </section>
            <footer className="barbershop-footer">
                <span>{shopName.toUpperCase()}</span>
                <span>EST. 2021</span>

                <div className="barbershop-footer-bottom">
                    <p>
                        Powered by Nexo Barber
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            window.location.href = 'https://nexobarber.app/'
                        }}
                    >
                        Acceso barberos
                        <span aria-hidden="true">→</span>
                    </button>
                </div>
            </footer>
        </main>
    )
}
