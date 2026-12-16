import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import WhatsAppReminderSettings from './WhatsAppReminderSettings'
import './PageSettings.css'

type GalleryItem = {
    id: string
    media_url: string
    storage_path: string | null
    media_type: 'image' | 'video'
    sort_order: number
    active: boolean
    show_on_landing: boolean
}

function PageSettings({ onLogoUpdated }: { onLogoUpdated?: () => void }) {

    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
    const [loadingGallery, setLoadingGallery] = useState(true)
    const [uploadingGallery, setUploadingGallery] = useState(false)
    const [barbershopId, setBarbershopId] = useState<string | null>(null)
    const [shopName, setShopName] = useState('')
    const [shopDescription, setShopDescription] = useState('')
    const [shopWhatsapp, setShopWhatsapp] = useState('')
    const [shopAddress, setShopAddress] = useState('')
    const [shopInstagram, setShopInstagram] = useState('')
    const [shopFacebook, setShopFacebook] = useState('')
    const [shopTikTok, setShopTikTok] = useState('')
    const [shopLogoUrl, setShopLogoUrl] = useState('')
    const [uploadingLogo, setUploadingLogo] = useState(false)
    const [shopLogoPath, setShopLogoPath] = useState<string | null>(null)


    const loadGallery = async (shopId: string) => {
        setLoadingGallery(true)

        const { data, error } = await supabase
            .from('barbershop_gallery')
            .select(
                'id, media_url, storage_path, media_type, sort_order, active, show_on_landing'
            )
            .eq('barbershop_id', shopId)
            .eq('active', true)
            .order('sort_order', { ascending: true })

        if (error) {
            console.error('Error loading gallery:', error)
            setLoadingGallery(false)
            return
        }

        setGalleryItems((data ?? []) as GalleryItem[])
        setLoadingGallery(false)
    }

    const loadBarbershopId = async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (!user) return
        const { data: profile, error } = await supabase
            .from('profiles')
            .select(`
            barbershop_id,
            barber_id,
            barbers (
                barbershop_id
            )
        `)
            .eq('id', user.id)
            .single()

        if (error) {
            console.error('Error loading barbershop:', error)
            return
        }

        const shopId =
            profile.barbershop_id ??
            profile.barbers?.[0]?.barbershop_id ??
            null

        setBarbershopId(shopId)

        if (shopId) {
            const { data: shop, error: shopError } = await supabase
                .from('barbershops')
                .select(
                    'name, description, whatsapp, address, instagram_url, facebook_url, tiktok_url, logo_url, logo_storage_path'
                )
                .eq('id', shopId)
                .single()

            if (shopError) {
                console.error('Error loading barbershop information:', shopError)
            } else {
                setShopName(shop?.name ?? '')
                setShopDescription(shop?.description ?? '')
                setShopWhatsapp(shop?.whatsapp ?? '')
                setShopAddress(shop?.address ?? '')
                setShopInstagram(shop?.instagram_url ?? '')
                setShopFacebook(shop?.facebook_url ?? '')
                setShopTikTok(shop?.tiktok_url ?? '')
                setShopLogoUrl(shop?.logo_url ?? '')
                setShopLogoPath(shop?.logo_storage_path ?? null)
            }

            await loadGallery(shopId)
        }
    }

    useEffect(() => {
        loadBarbershopId()
    }, [])

    const handleGalleryFileChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0]

        if (!file) return

        if (galleryItems.length >= 10) {
            alert('La galería permite un máximo de 10 trabajos.')
            e.target.value = ''
            return
        }

        if (!barbershopId) {
            console.error('No barbershop linked to current user')
            return
        }

        setUploadingGallery(true)

        const filePath = `gallery/${Date.now()}-${file.name}`

        const { error: uploadError } = await supabase.storage
            .from('barbershop-gallery')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Error uploading gallery file:', uploadError)
            setUploadingGallery(false)
            return
        }

        const { data: publicUrlData } = supabase.storage
            .from('barbershop-gallery')
            .getPublicUrl(filePath)

        const mediaType: 'image' | 'video' =
            file.type.startsWith('video/')
                ? 'video'
                : 'image'

        const { error: insertError } = await supabase
            .from('barbershop_gallery')
            .insert({
                barbershop_id: barbershopId,
                media_url: publicUrlData.publicUrl,
                storage_path: filePath,
                media_type: mediaType,
                sort_order: galleryItems.length,
                active: true,
                show_on_landing: false,
            })

        if (insertError) {
            console.error('Error saving gallery item:', insertError)

            // Evita dejar un archivo huérfano si falla la BD
            await supabase.storage
                .from('barbershop-gallery')
                .remove([filePath])

            setUploadingGallery(false)
            return
        }

        await loadGallery(barbershopId)

        e.target.value = ''
        setUploadingGallery(false)
    }

    const handleToggleLanding = async (item: GalleryItem) => {
        const featuredCount = galleryItems.filter(
            (galleryItem) => galleryItem.show_on_landing
        ).length

        if (!item.show_on_landing && featuredCount >= 3) {
            alert('Puedes mostrar un máximo de 3 trabajos en la portada.')
            return
        }

        const { error } = await supabase
            .from('barbershop_gallery')
            .update({
                show_on_landing: !item.show_on_landing,
            })
            .eq('id', item.id)
            .eq('barbershop_id', barbershopId)

        if (error) {
            console.error('Error updating landing item:', error)
            return
        }

        if (barbershopId) {
            await loadGallery(barbershopId)
        }
    }

    const handleDeleteGalleryItem = async (item: GalleryItem) => {
        if (!barbershopId) return

        if (item.storage_path) {
            const { error: storageError } = await supabase.storage
                .from('barbershop-gallery')
                .remove([item.storage_path])

            if (storageError) {
                console.error(
                    'Error deleting gallery file:',
                    storageError
                )
                return
            }
        }

        const { error } = await supabase
            .from('barbershop_gallery')
            .delete()
            .eq('id', item.id)
            .eq('barbershop_id', barbershopId)

        if (error) {
            console.error('Error deleting gallery item:', error)
            return
        }

        await loadGallery(barbershopId)
    }

    const handleMoveGalleryItemUp = async (index: number) => {
        if (!barbershopId || index === 0) return

        const currentItem = galleryItems[index]
        const previousItem = galleryItems[index - 1]

        const currentOrder = currentItem.sort_order
        const previousOrder = previousItem.sort_order

        const { error: firstError } = await supabase
            .from('barbershop_gallery')
            .update({ sort_order: previousOrder })
            .eq('id', currentItem.id)
            .eq('barbershop_id', barbershopId)

        if (firstError) {
            console.error('Error moving gallery item:', firstError)
            return
        }

        const { error: secondError } = await supabase
            .from('barbershop_gallery')
            .update({ sort_order: currentOrder })
            .eq('id', previousItem.id)
            .eq('barbershop_id', barbershopId)

        if (secondError) {
            console.error('Error moving gallery item:', secondError)
            return
        }

        await loadGallery(barbershopId)
    }

    const handleMoveGalleryItemDown = async (index: number) => {
        if (
            !barbershopId ||
            index === galleryItems.length - 1
        ) return

        const currentItem = galleryItems[index]
        const nextItem = galleryItems[index + 1]

        const currentOrder = currentItem.sort_order
        const nextOrder = nextItem.sort_order

        const { error: firstError } = await supabase
            .from('barbershop_gallery')
            .update({ sort_order: nextOrder })
            .eq('id', currentItem.id)
            .eq('barbershop_id', barbershopId)

        if (firstError) {
            console.error('Error moving gallery item:', firstError)
            return
        }

        const { error: secondError } = await supabase
            .from('barbershop_gallery')
            .update({ sort_order: currentOrder })
            .eq('id', nextItem.id)
            .eq('barbershop_id', barbershopId)

        if (secondError) {
            console.error('Error moving gallery item:', secondError)
            return
        }

        await loadGallery(barbershopId)
    }

    const handleSaveShopInfo = async () => {
        if (!barbershopId) return
        const { error } = await supabase
            .from('barbershops')
            .update({
                name: shopName.trim(),
                description: shopDescription.trim() || null,
                whatsapp: shopWhatsapp.trim() || null,
                address: shopAddress.trim() || null,
                instagram_url: shopInstagram.trim() || null,
                facebook_url: shopFacebook.trim() || null,
                tiktok_url: shopTikTok.trim() || null,
            })
            .eq('id', barbershopId)

        if (error) {
            console.error('Error saving barbershop information:', error)
            alert('No pudimos guardar los cambios.')
            return
        }

        alert('Información guardada correctamente.')
    }

    const handleLogoChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0]

        if (!file || !barbershopId) return

        if (!file.type.startsWith('image/')) {
            alert('Selecciona una imagen válida.')
            e.target.value = ''
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('El logo no puede pesar más de 5 MB.')
            e.target.value = ''
            return
        }

        setUploadingLogo(true)

        const extension =
            file.name.split('.').pop()?.toLowerCase() || 'png'

        const filePath =
            `${barbershopId}/logo-${Date.now()}.${extension}`

        const { error: uploadError } = await supabase.storage
            .from('barbershop-logos')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Error uploading logo:', uploadError)
            alert('No pudimos subir el logo.')
            setUploadingLogo(false)
            return
        }

        const { data } = supabase.storage
            .from('barbershop-logos')
            .getPublicUrl(filePath)

        const publicUrl = data.publicUrl

        const { error: updateError } = await supabase
            .from('barbershops')
            .update({
                logo_url: publicUrl,
                logo_storage_path: filePath,
            })
            .eq('id', barbershopId)
            .select('logo_url')
            .single()

        if (updateError) {
            console.error('Error saving logo:', updateError)

            alert('El logo se subió, pero no pudimos guardarlo.')
            setUploadingLogo(false)
            return
        }
        console.log('LOGO ANTERIOR A BORRAR:', shopLogoPath)
        console.log('LOGO NUEVO:', filePath)

        if (shopLogoPath && shopLogoPath !== filePath) {
            const { data: deleteData, error: deleteError } = await supabase.storage
                .from('barbershop-logos')
                .remove([shopLogoPath])

            console.log('ARCHIVO QUE SUPABASE DICE HABER BORRADO:', deleteData)
            console.log('ERROR DELETE:', deleteError)

            if (deleteError) {
                console.error('Error deleting previous logo:', deleteError)
            }
        }

        setShopLogoUrl(publicUrl)
        setShopLogoPath(filePath)
        onLogoUpdated?.()
        setUploadingLogo(false)
        e.target.value = ''
    }

    return (
        <main className="page-settings">
            <div className="page-settings-container">
                <h1>Configuración de página</h1>

                <p>
                    Administra tu página pública y los recordatorios de tu barbería.
                </p>

                {barbershopId && (
                    <WhatsAppReminderSettings key={barbershopId} barbershopId={barbershopId} />
                )}

                <h2 className="page-settings-gallery-title">Galería</h2>

                <p>
                    {galleryItems.length} de 10 trabajos
                </p>
                <p className="page-settings-gallery-help">
                    ★ Los trabajos marcados aparecen en la portada · Máximo 3
                </p>

                <label className="page-settings-upload">
                    <span>
                        {uploadingGallery
                            ? 'Subiendo...'
                            : galleryItems.length >= 10
                                ? 'Galería completa'
                                : '+ Agregar trabajo'}
                    </span>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,video/mp4"
                        onChange={handleGalleryFileChange}
                        disabled={uploadingGallery || galleryItems.length >= 10}
                    />
                </label>

                {loadingGallery ? (
                    <p>Cargando galería...</p>
                ) : galleryItems.length === 0 ? (
                    <p>Aún no hay trabajos en la galería.</p>
                ) : (
                    <div className="page-settings-gallery-grid">
                        {galleryItems.map((item, index) => (
                            <div key={item.id}>
                                {item.media_type === 'video' ? (
                                    <video
                                        src={item.media_url}
                                        controls
                                        playsInline
                                    />
                                ) : (
                                    <img
                                        src={item.media_url}
                                        alt="Trabajo de la barbería"
                                    />
                                )}
                                <div className="page-settings-gallery-actions">
                                    <button
                                        type="button"
                                        onClick={() => handleToggleLanding(item)}
                                        title={
                                            item.show_on_landing
                                                ? 'Quitar de portada'
                                                : 'Mostrar en portada'
                                        }
                                        aria-label={
                                            item.show_on_landing
                                                ? 'Quitar de portada'
                                                : 'Mostrar en portada'
                                        }
                                    >
                                        {item.show_on_landing ? '★' : '☆'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleMoveGalleryItemUp(index)}
                                        disabled={index === 0}
                                    >
                                        ↑
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleMoveGalleryItemDown(index)}
                                        disabled={index === galleryItems.length - 1}
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const confirmed = window.confirm(
                                                '¿Seguro que quieres eliminar este trabajo?'
                                            )
                                            if (confirmed) handleDeleteGalleryItem(item)
                                        }}
                                        title="Eliminar trabajo"
                                        aria-label="Eliminar trabajo"
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <section className="page-settings-section">
                    <h2>Información de la barbería</h2>

                    <p className="page-settings-section-description">
                        Configura la información que tus clientes verán en la página pública.
                    </p>

                    <div className="page-settings-logo">
                        <span className="page-settings-logo-label">Logo de la barbería</span>

                        {shopLogoUrl ? (
                            <img
                                src={shopLogoUrl}
                                alt="Logo de la barbería"
                                className="page-settings-logo-preview"
                            />
                        ) : (
                            <div className="page-settings-logo-empty">
                                Sin logo
                            </div>
                        )}
                        <label className="page-settings-logo-upload">
                            {uploadingLogo
                                ? 'Subiendo...'
                                : shopLogoUrl
                                    ? 'Cambiar logo'
                                    : 'Subir logo'}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleLogoChange}
                                disabled={uploadingLogo}
                            />
                        </label>
                    </div>

                    <div className="page-settings-field">
                        <label htmlFor="shop-name">Nombre de la barbería</label>
                        <input
                            id="shop-name"
                            type="text"
                            value={shopName}
                            onChange={(e) => setShopName(e.target.value)}
                        />
                    </div>

                    <div className="page-settings-field">
                        <label htmlFor="shop-description">Descripción</label>
                        <textarea
                            id="shop-description"
                            value={shopDescription}
                            onChange={(e) => setShopDescription(e.target.value)}
                            rows={4}
                            placeholder="Cuéntales brevemente a tus clientes sobre tu barbería."
                        />
                    </div>
                    <div className="page-settings-field">
                        <label htmlFor="shop-whatsapp">WhatsApp</label>
                        <input
                            id="shop-whatsapp"
                            type="tel"
                            value={shopWhatsapp}
                            onChange={(e) => setShopWhatsapp(e.target.value)}
                            placeholder="Ej. 6251234567"
                        />
                    </div>
                    <div className="page-settings-field">
                        <label htmlFor="shop-address">Dirección</label>
                        <input
                            id="shop-address"
                            type="text"
                            value={shopAddress}
                            onChange={(e) => setShopAddress(e.target.value)}
                            placeholder="Ej. Av. Juárez 123, Cd. Cuauhtémoc, Chih."
                        />
                    </div>
                    <div className="page-settings-field">
                        <label htmlFor="shop-instagram">Instagram</label>
                        <input
                            id="shop-instagram"
                            type="url"
                            value={shopInstagram}
                            onChange={(e) => setShopInstagram(e.target.value)}
                            placeholder="https://www.instagram.com/tu_barberia"
                        />
                    </div>
                    <div className="page-settings-field">
                        <label htmlFor="shop-facebook">Facebook</label>
                        <input
                            id="shop-facebook"
                            type="url"
                            value={shopFacebook}
                            onChange={(e) => setShopFacebook(e.target.value)}
                            placeholder="https://www.facebook.com/tu_barberia"
                        />
                    </div>
                    <div className="page-settings-field">
                        <label htmlFor="shop-tiktok">TikTok</label>
                        <input
                            id="shop-tiktok"
                            type="url"
                            value={shopTikTok}
                            onChange={(e) => setShopTikTok(e.target.value)}
                            placeholder="https://www.tiktok.com/@tu_barberia"
                        />
                    </div>
                    <button
                        type="button"
                        className="page-settings-save"
                        onClick={handleSaveShopInfo}
                    >
                        Guardar cambios
                    </button>
                </section>
            </div>
        </main>
    )

}

export default PageSettings
