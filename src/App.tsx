import { lazy, Suspense, useEffect, useState } from 'react'
import Login from './pages/Login/Login'
import {
  getCurrentProfile,
  logout,
} from './services/authService'
import BarberAgenda from './pages/BarberAgenda/BarberAgenda'
import NewAppointment from './pages/NewAppointment/NewAppointment'
import './App.css'
import PublicBooking from './pages/PublicBooking/PublicBooking'
import PublicReview from './pages/PublicReview/PublicReview'
import SocialLinks from './pages/SocialLinks/SocialLinks'
import MyAccount from './pages/MyAccount/MyAccount'
import { supabase } from './lib/supabase'
import BarberManagement from './pages/BarberManagement/BarberManagement'
import Privacy from './pages/Privacy/Privacy'
import Terms from './pages/Terms/Terms'
import DataDeletion from './pages/DataDeletion/DataDeletion'
import Home from './pages/Home/Home'
import BarbershopLanding from './pages/BarbershopLanding/BarbershopLanding'
import Works from './pages/Works/Works'
import PageSettings from './pages/PageSettings/PageSettings'
import ReviewManagement from './pages/ReviewManagement/ReviewManagement'
import BarbershopLogo from './components/ui/BarbershopLogo'
import { useBarbershopDetails } from './hooks/useBarbershopDetails'

const WalkInSale = lazy(() => import('./pages/WalkInSale/WalkInSale'))

type ProfileBarber = {
  name: string
  barbershop_id: string | null
}

type Profile = {
  role: 'partner' | 'barber'
  active: boolean
  barber_id: string
  barbershop_id: string | null
  barbers: ProfileBarber | ProfileBarber[] | null
}

function App() {
  // Las páginas legales son públicas y no requieren cargar la sesión.
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '/privacy') return <Privacy />
  if (path === '/terms') return <Terms />
  if (path === '/eliminacion-de-datos' || path === '/data-deletion') return <DataDeletion />

  return <NexoApp />
}

function NexoApp() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<
    'agenda' |
    'newAppointment' |
    'walkInSale' |
    'myAccount' |
    'barberManagement' |
    'pageSettings' |
    'reviewManagement'
  >('agenda')
  const [walkInContext, setWalkInContext] = useState<{
    barberId: string
    barberName: string
    clientLookupBarberIds: string[]
    date: string
  } | null>(null)
  const [walkInReturn, setWalkInReturn] = useState<{ barberId: string; date: string } | null>(null)
  const [newAppointmentDate, setNewAppointmentDate] = useState<string | null>(null)
  const [editingAppointmentId, setEditingAppointmentId] =
    useState<string | null>(null)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [barberAvatarUrl, setBarberAvatarUrl] = useState('')
  const [logoRevision, setLogoRevision] = useState(0)
  const profileBarber = Array.isArray(profile?.barbers) ? profile.barbers[0] : profile?.barbers
  const shop = useBarbershopDetails(
    profile?.barbershop_id ?? profileBarber?.barbershop_id,
    { revision: logoRevision, staff: true }
  )

  useEffect(() => {
    async function loadSession() {
      const profileData = await getCurrentProfile()

      if (profileData) {
        setProfile(profileData)
      }

      setLoading(false)
    }

    loadSession()
  }, [])


  async function handleLoginSuccess() {
    const profileData = await getCurrentProfile()

    if (profileData) {
      setView('agenda')
      setProfile(profileData)
    }
  }

  async function handleLogout() {
    const success = await logout()

    if (success) {
      setWalkInContext(null)
      setWalkInReturn(null)
      setView('agenda')
      setProfile(null)
    }
  }

  useEffect(() => {
    async function loadBarberAvatar() {
      if (!profile?.barber_id) {
        setBarberAvatarUrl('')
        return
      }

      const { data, error } = await supabase
        .from('barbers')
        .select('avatar_url')
        .eq('id', profile.barber_id)
        .maybeSingle()

      if (error) {
        console.error('Error al cargar avatar del barbero:', error)
        return
      }

      setBarberAvatarUrl(data?.avatar_url ?? '')
    }

    loadBarberAvatar()
  }, [profile?.barber_id])


  if (loading) {
    return <div>Cargando...</div>
  }

  const hostname = window.location.hostname

  const isInTheCutSubdomain =
    hostname === 'inthecut.nexobarber.app'

  if (window.location.pathname === '/redes') {
    return <SocialLinks includeStaffSocialLinks={Boolean(profile)} />
  }
  if (window.location.pathname === '/home') {
    return <Home />
  }

  if (window.location.pathname === '/landing') {
    return <BarbershopLanding />
  }
  if (window.location.pathname === '/trabajos') {
    return <Works />
  }
  if (window.location.pathname === '/opinion') {
    return <PublicReview branded={isInTheCutSubdomain || import.meta.env.DEV} />
  }
  if (window.location.pathname === '/reservar') {
    return <PublicBooking />
  }

  if (
    isInTheCutSubdomain &&
    window.location.pathname === '/'
  ) {
    return <BarbershopLanding />
  }


  if (!profile) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  const barberName = profileBarber?.name




  return (
    <>


      <div className="user-menu">
        <button
          type="button"
          className="user-menu-trigger"
          onClick={() =>
            setAccountMenuOpen((open) => !open)
          }
        >
          {shop && (
            <BarbershopLogo
              logoUrl={shop.logo_url}
              name={shop.name}
              className="user-menu-shop-logo"
            />
          )}
          <span className="user-menu-avatar">
            {barberAvatarUrl ? (
              <img
                src={barberAvatarUrl}
                alt={barberName ?? 'Barbero'}
              />
            ) : (
              barberName?.charAt(0).toUpperCase() || 'N'
            )}
          </span>

          <span className="user-menu-label">
            Cuenta
          </span>

          <span className="user-menu-arrow">
            {accountMenuOpen ? '↑' : '↓'}
          </span>
        </button>

        {accountMenuOpen && (
          <div className="user-menu-dropdown">
            <button
              type="button"
              onClick={() => {
                setView('myAccount')
                setAccountMenuOpen(false)
              }}
            >
              Mi cuenta
            </button>

            {profile.role === 'partner' && (
              <button
                type="button"
                onClick={() => {
                  setView('barberManagement')
                  setAccountMenuOpen(false)
                }}
              >
                Administrar barberos
              </button>
            )}

            {profile.role === 'partner' && (
              <button
                type="button"
                onClick={() => {
                  setView('pageSettings')
                  setAccountMenuOpen(false)
                }}
              >
                Configuración de página
              </button>
            )}
            {profile.role === 'partner' && (
              <button
                type="button"
                onClick={() => {
                  setView('reviewManagement')
                  setAccountMenuOpen(false)
                }}
              >
                ⭐ Administrar reseñas
              </button>
            )}
            <div className="user-menu-divider" />

            <button
              type="button"
              className="user-menu-logout"
              onClick={() => {
                setAccountMenuOpen(false)
                handleLogout()
              }}
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>



      {view === 'agenda' && (
        <BarberAgenda
          currentBarberName={barberName ?? ''}
          currentBarberId={profile.barber_id}
          role={profile.role}
          barbershopId={profile.barbershop_id}
          canRecordWalkIn={profile.active && Boolean(profile.barbershop_id)}
          initialSelection={walkInReturn}
          onNewWalkIn={(context) => {
            setWalkInContext(context)
            setWalkInReturn({ barberId: context.barberId, date: context.date })
            setView('walkInSale')
          }}
          onNewAppointment={(date) => {
            setWalkInReturn(null)
            setEditingAppointmentId(null)
            setNewAppointmentDate(date)
            setView('newAppointment')
          }}
          onEditAppointment={(appointmentId) => {
            setWalkInReturn(null)
            setEditingAppointmentId(appointmentId)
            setView('newAppointment')
          }}
        />
      )}

      {view === 'newAppointment' && (
        <NewAppointment
          onBack={() => setView('agenda')}
          currentBarberName={barberName ?? ''}
          currentBarberId={profile.barber_id}
          role={profile.role}
          editingAppointmentId={editingAppointmentId}
          initialDate={newAppointmentDate}
          onSaved={() => setView('agenda')}
        />
      )}

      {view === 'walkInSale' && walkInContext && (
        <Suspense fallback={<p role="status">Cargando formulario…</p>}>
          <WalkInSale
            barberId={walkInContext.barberId}
            barberName={walkInContext.barberName}
            clientLookupBarberIds={walkInContext.clientLookupBarberIds}
            initialDate={walkInContext.date}
            onBack={() => {
              setWalkInContext(null)
              setView('agenda')
            }}
            onSaved={(date) => {
              setWalkInReturn({ barberId: walkInContext.barberId, date })
              setWalkInContext(null)
              setView('agenda')
            }}
          />
        </Suspense>
      )}

      {view === 'myAccount' && (
        <MyAccount
          barberName={barberName ?? ''}
          barberId={profile.barber_id}
          onBack={() => setView('agenda')}
          onAvatarUpdated={(url) => setBarberAvatarUrl(url)}
        />
      )}

      {view === 'barberManagement' && (
        <BarberManagement
          onBack={() => setView('agenda')}
        />
      )}
      {view === 'pageSettings' && (
        <PageSettings onLogoUpdated={() => setLogoRevision((revision) => revision + 1)} />
      )}
      {view === 'reviewManagement' && profile.role === 'partner' && (
        <ReviewManagement
          onBack={() => setView('agenda')}
        />
      )}
    </>
  )
}

export default App
