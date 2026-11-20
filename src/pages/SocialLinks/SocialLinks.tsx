import './SocialLinks.css'
import itcMonogram from '../../assets/itc-monogram.png'
import itcLogo from '../../assets/itc-logo.png'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'



function SocialLinks() {

    const [instagramUrl, setInstagramUrl] = useState('')
    const [facebookUrl, setFacebookUrl] = useState('')
    const [tiktokUrl, setTiktokUrl] = useState('')

    useEffect(() => {
        const loadSocialLinks = async () => {
            const { data, error } = await supabase
                .from('barbershops')
                .select('instagram_url, facebook_url, tiktok_url')
                .eq(
                    'id',
                    '1ffea225-f2f8-4db7-9124-2859c7f8b97f'
                )
                .single()

            if (error) {
                console.error('Error loading social links:', error)
                return
            }

            setInstagramUrl(data?.instagram_url ?? '')
            setFacebookUrl(data?.facebook_url ?? '')
            setTiktokUrl(data?.tiktok_url ?? '')
        }

        loadSocialLinks()
    }, [])


    return (
        <main className="social-links-page">
            <section className="social-links-container">

                <a
                    href="/landing"
                    className="social-back-link"
                >
                    ← Volver
                </a>

                <header className="social-brand">
                    <img
                        src={itcMonogram}
                        alt=""
                        className="social-monogram"
                    />

                    <img
                        src={itcLogo}
                        alt="In The Cut Barber Studio"
                        className="social-wordmark"
                    />
                </header>

                <section className="social-intro">
                    <span className="social-eyebrow">MANTENTE CONECTADO</span>
                    <h2>Síguenos en redes</h2>
                    <p>
                        Conoce nuestro trabajo, novedades y contenido.
                    </p>
                </section>

                <div className="social-list">

                    <a
                        href={instagramUrl || 'https://www.instagram.com/inthecutbarbershop4'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-card"
                    >
                        <div>
                            <strong>Instagram</strong>
                            <span>
                                {instagramUrl
                                    ? `@${instagramUrl.split('/').filter(Boolean).pop()}`
                                    : '@inthecutbarbershop4'}
                            </span>
                        </div>
                        <span className="social-arrow">↗</span>
                    </a>

                    <a
                        href={facebookUrl || 'https://www.facebook.com/profile.php?id=61589639795615'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-card"
                    >
                        <div>
                            <strong>Facebook</strong>
                            <span>In The Cut Barber Studio</span>
                        </div>
                        <span className="social-arrow">↗</span>
                    </a>

                    <a
                        href={tiktokUrl || 'https://www.tiktok.com/@inthecutbarbershop4'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-card"
                    >
                        <div>
                            <strong>TikTok</strong>
                            <span>
                                {tiktokUrl
                                    ? `@${tiktokUrl.split('/').filter(Boolean).pop()?.replace(/^@/, '')}`
                                    : '@inthecutbarbershop4'}
                            </span>
                        </div>
                        <span className="social-arrow">↗</span>
                    </a>

                </div>

                <p className="social-cta-text">
                    ¿Listo para tu próximo corte?
                </p>

                <a
                    href="/reservar"
                    className="social-booking-button"
                >
                    Reservar una cita
                </a>

                <footer className="social-footer">
                    POWERED BY NEXO
                </footer>

            </section>
        </main>
    )
}

export default SocialLinks