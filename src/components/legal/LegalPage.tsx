import { useEffect, type ReactNode } from 'react'
import { legalContact, legalMailto } from './legalContact'
import './LegalPage.css'

type LegalRoute = '/privacy' | '/terms' | '/eliminacion-de-datos'

const legalLinks: { path: LegalRoute; label: string }[] = [
  { path: '/privacy', label: 'Privacidad' },
  { path: '/terms', label: 'Condiciones del servicio' },
  { path: '/eliminacion-de-datos', label: 'Eliminación de datos' },
]

type LegalPageProps = {
  route: LegalRoute
  title: string
  children: ReactNode
}

export default function LegalPage({ route, title, children }: LegalPageProps) {
  useEffect(() => {
    const previousTitle = document.title
    const previousLanguage = document.documentElement.lang
    document.documentElement.lang = 'es-MX'
    document.title = `${title} | Nexo Barber`
    return () => {
      document.title = previousTitle
      document.documentElement.lang = previousLanguage
    }
  }, [title])

  return (
    <div className="nexo-legal">
      <header className="nexo-legal__header">
        <div className="nexo-legal__header-inner">
          <a className="nexo-legal__brand" href="/home">Nexo Barber</a>
          <nav className="nexo-legal__nav" aria-label="Información legal">
            {legalLinks.map(({ path, label }) => (
              <a key={path} href={path} aria-current={route === path ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="nexo-legal__main">
        <article className="nexo-legal__document" aria-labelledby="nexo-legal-title">
          <div className="nexo-legal__title">
            <h1 id="nexo-legal-title">{title}</h1>
            <p className="nexo-legal__date">Última actualización: {legalContact.revisionDate}</p>
          </div>
          {children}
        </article>
        <footer className="nexo-legal__footer">
          <span>Nexo Barber</span>
          <a href={legalMailto('Consulta sobre Nexo Barber')}>{legalContact.email}</a>
        </footer>
      </main>
    </div>
  )
}
