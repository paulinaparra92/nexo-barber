import './SocialLinks.css'
import BarbershopLogo from '../../components/ui/BarbershopLogo'
import { IN_THE_CUT_BARBERSHOP_ID, IN_THE_CUT_NAME, useBarbershopDetails } from '../../hooks/useBarbershopDetails'



function SocialLinks({ includeStaffSocialLinks = false }: { includeStaffSocialLinks?: boolean }) {

    const shop = useBarbershopDetails(IN_THE_CUT_BARBERSHOP_ID, { includeStaffSocialLinks })
    const instagramUrl = shop?.instagram_url
    const facebookUrl = shop?.facebook_url
    const tiktokUrl = shop?.tiktok_url


    return (
        <main className="social-links-page itc-page">
            <section className="social-links-container">

                <a
                    href="/landing"
                    className="social-back-link itc-back-link"
                >
                    ← Volver
                </a>

                <header className="social-brand">
                    <BarbershopLogo
                        logoUrl={shop?.logo_url}
                        showNameWhenMissing
                        name={shop?.name || IN_THE_CUT_NAME}
                        className="itc-page-logo"
                    />
                </header>

                <section className="social-intro">
                    <span className="social-eyebrow">MANTENTE CONECTADO</span>
                    <h1>Síguenos en redes</h1>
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
                            <span>{shop?.name || IN_THE_CUT_NAME}</span>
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
                    className="social-booking-button itc-primary-action"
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
