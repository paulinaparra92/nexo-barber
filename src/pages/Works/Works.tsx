import './Works.css'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import BarbershopLogo from '../../components/ui/BarbershopLogo'
import { IN_THE_CUT_BARBERSHOP_ID, IN_THE_CUT_NAME, useBarbershopDetails } from '../../hooks/useBarbershopDetails'

type GalleryItem = {
    id: string
    media_url: string
    media_type: 'image' | 'video'
    sort_order: number
}

function Works() {

    const shop = useBarbershopDetails(IN_THE_CUT_BARBERSHOP_ID)
    const [selectedWork, setSelectedWork] = useState<{
        src: string
        type: 'image' | 'video'
    } | null>(null)

    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
    const [loadingGallery, setLoadingGallery] = useState(true)

    useEffect(() => {
        const loadGallery = async () => {
            const { data, error } = await supabase
                .from('barbershop_gallery')
                .select('id, media_url, media_type, sort_order')
                .eq(
                    'barbershop_id',
                    IN_THE_CUT_BARBERSHOP_ID
                )
                .eq('active', true)
                .order('sort_order', { ascending: true })

            if (error) {
                console.error('Error loading works gallery:', error)
                setLoadingGallery(false)
                return
            }

            setGalleryItems((data ?? []) as GalleryItem[])
            setLoadingGallery(false)
        }

        loadGallery()
    }, [])


    return (
        <main className="works-page itc-page">
            <header className="works-header">
                <button
                    type="button"
                    className="works-back itc-back-link"
                    onClick={() => {
                        window.location.href = '/landing'
                    }}
                >
                    <span aria-hidden="true">←</span>
                    Volver
                </button>
                <BarbershopLogo
                    logoUrl={shop?.logo_url}
                    showNameWhenMissing
                    name={shop?.name || IN_THE_CUT_NAME}
                    className="works-shop-logo itc-page-logo"
                />



                <h1>
                    Nuestro trabajo.
                </h1>

                <p>
                    Algunos estilos, cortes y detalles realizados en la barbería.
                </p>
            </header>

            {loadingGallery ? (
                <p>Cargando trabajos...</p>
            ) : (
                <section className="works-gallery">
                    {galleryItems.map((item, index) => (
                        <button
                            key={item.id}
                            type="button"
                            className={`works-gallery-item ${index === 0
                                    ? 'works-gallery-featured'
                                    : index === 3
                                        ? 'works-gallery-wide'
                                        : ''
                                }`}
                            onClick={() => {
                                setSelectedWork({
                                    src: item.media_url,
                                    type: item.media_type,
                                })
                            }}
                        >
                            {item.media_type === 'video' ? (
                                <video
                                    src={item.media_url}
                                    muted
                                    loop
                                    playsInline
                                />
                            ) : (
                                <img
                                    src={item.media_url}
                                    alt="Trabajo realizado en In The Cut"
                                />
                            )}
                        </button>
                    ))}
                </section>
            )}

            {selectedWork && (
                <div
                    className="works-lightbox"
                    onClick={() => {
                        setSelectedWork(null)
                    }}
                >
                    <button
                        type="button"
                        className="works-lightbox-close"
                        onClick={() => {
                            setSelectedWork(null)
                        }}
                        aria-label="Cerrar imagen"
                    >
                        ×
                    </button>

                    {selectedWork.type === 'image' ? (
                        <img
                            src={selectedWork.src}
                            alt="Trabajo de In The Cut en tamaño completo"
                            onClick={(event) => {
                                event.stopPropagation()
                            }}
                        />
                    ) : (
                        <video
                            src={selectedWork.src}
                            controls
                            autoPlay
                            playsInline
                            onClick={(event) => {
                                event.stopPropagation()
                            }}
                        />
                    )}
                </div>
            )}
        </main>
    )
}

export default Works
