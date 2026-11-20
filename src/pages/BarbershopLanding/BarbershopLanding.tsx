import './BarbershopLanding.css'
import itcLogo from '../../assets/itc-logo-2.png'


import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'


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
type LandingReview = {
    id: string
    client_name: string
    rating: number
    comment: string
    created_at: string
}

export default function BarbershopLanding() {

    const [barbers, setBarbers] = useState<LandingBarber[]>([])
    const [landingWorks, setLandingWorks] = useState<LandingWork[]>([])
    const [landingReviews, setLandingReviews] = useState<LandingReview[]>([])
    const [activeReviewIndex, setActiveReviewIndex] = useState(0)
    const [shopLogoUrl, setShopLogoUrl] = useState<string | null>(null)
    const [shopName, setShopName] = useState('In The Cut Barber Studio')
    const [shopDescription, setShopDescription] = useState(
        'Barbería, estilo y atención personalizada en un solo lugar.'
    )
    const [shopAddress, setShopAddress] = useState(
        'Cd. Cuauhtémoc, Chihuahua'
    )
    const [shopWhatsapp, setShopWhatsapp] = useState('')

    useEffect(() => {
        const loadShopLogo = async () => {
            const { data, error } = await supabase
                .from('barbershops')
                .select('logo_url, name, description, address, whatsapp, instagram_url')
                .eq(
                    'id',
                    '1ffea225-f2f8-4db7-9124-2859c7f8b97f'
                )
                .single()

            if (error) {
                console.error('Error loading shop logo:', error)
                return
            }

            setShopLogoUrl(data?.logo_url ?? null)
            setShopName(data?.name ?? 'In The Cut Barber Studio')
            setShopDescription(
                data?.description ||
                'Barbería, estilo y atención personalizada en un solo lugar.'
            )
            setShopAddress(
                data?.address || 'Cd. Cuauhtémoc, Chihuahua'
            )
            setShopWhatsapp(data?.whatsapp ?? '')
        }

        loadShopLogo()
    }, [])

    useEffect(() => {
        const loadLandingWorks = async () => {
            const { data, error } = await supabase
                .from('barbershop_gallery')
                .select('id, media_url, media_type, sort_order')
                .eq(
                    'barbershop_id',
                    '1ffea225-f2f8-4db7-9124-2859c7f8b97f'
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
                .select('id, client_name, rating, comment, created_at')
                .eq('barbershop_id', '1ffea225-f2f8-4db7-9124-2859c7f8b97f')
                .eq('status', 'approved')
                .order('created_at', { ascending: false })
                .limit(5)

            if (error) {
                console.error('Error al cargar opiniones:', error)
                return
            }

            setLandingReviews((data ?? []) as LandingReview[])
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

    const whatsappNumber = shopWhatsapp.replace(/\D/g, '')

    const whatsappLink = whatsappNumber
        ? `https://wa.me/${whatsappNumber.length === 10
            ? `52${whatsappNumber}`
            : whatsappNumber
        }`
        : null

    return (
        <main className="barbershop-landing">
            <section className="barbershop-hero">
                <img
                    src={shopLogoUrl || itcLogo}
                    alt="In The Cut Barber Studio"
                    className="barbershop-hero-logo"
                />

                <p className="barbershop-hero-location">
                    {shopAddress}
                </p>

                <h1 className="barbershop-hero-title">
                    Tu estilo. Tu espacio.
                </h1>

                <p className="barbershop-hero-text">
                    {shopDescription}
                </p>

                <button
                    type="button"
                    className="barbershop-hero-button"
                    onClick={() => {
                        window.location.href = '/reservar'
                    }}
                >
                    RESERVAR CITA
                </button>
            </section>


            <section className="barbershop-work">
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

            <section className="barbershop-reviews">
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
                    <div className="barbershop-review-card">
                        <div className="barbershop-review-stars">
                            {'★'.repeat(landingReviews[activeReviewIndex].rating)}
                        </div>

                        <p className="barbershop-review-quote">
                            “{landingReviews[activeReviewIndex].comment}”
                        </p>

                        <div className="barbershop-review-author">
                            <strong>{landingReviews[activeReviewIndex].client_name}</strong>
                            <span>Cliente de In The Cut</span>
                        </div>
                    </div>
                )}
                {landingReviews.length > 1 && (
                    <div className="barbershop-review-navigation">
                        {landingReviews.map((review, index) => (
                            <span
                                key={review.id}
                                className={index === activeReviewIndex ? 'active' : ''}
                            />
                        ))}

                        <button
                            type="button"
                            aria-label="Siguiente opinión"
                            disabled={landingReviews.length <= 1}
                            onClick={() => {
                                setActiveReviewIndex((currentIndex) =>
                                    (currentIndex + 1) % landingReviews.length
                                )
                            }}
                        >
                            →
                        </button>
                    </div>
                )}
                <p className="barbershop-section-text">
                    ¿Ya nos visitaste? Después de tu cita podrás recibir
                    una invitación para compartir tu experiencia.
                </p>
            </section>

            <section className="barbershop-team">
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

            <section className="barbershop-contact">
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