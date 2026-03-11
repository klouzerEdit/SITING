import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { StoreProvider, useStore } from '../src/context/StoreContext'
import { trackClick, trackPageView } from '../src/lib/analytics'
import { FilmGrain } from '../src/components/FilmGrain'
import { Navbar } from '../src/components/Navbar'
import { SearchOverlay } from '../src/components/SearchOverlay'
import { QuickViewModal } from '../src/components/QuickViewModal'
import { CartPanel } from '../src/components/CartPanel'
import { ProfilePanel } from '../src/components/ProfilePanel'
import { SiteFooter } from '../src/components/SiteFooter'
import { ToastViewport } from '../src/components/ToastViewport'

import '../styles/globals.css'

function AppShell({ Component, pageProps }) {
  const router = useRouter()
  const isAdminRoute = router.pathname.startsWith('/admin')
  const { openSearch } = useStore()

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openSearch])

  useEffect(() => {
    if (router.pathname.startsWith('/admin')) return
    trackPageView(router.pathname)
  }, [router.pathname])

  useEffect(() => {
    const onDocClick = (e) => {
      const target = e.target
      const link = target.closest('a[href]')
      const trackEl = target.closest('[data-track]')
      if (link && !link.getAttribute('href')?.startsWith('#')) {
        const label = (link.textContent || link.getAttribute('aria-label') || link.getAttribute('href') || '').slice(0, 80)
        const path = link.getAttribute('href') || ''
        trackClick(label.trim() || path, path.startsWith('http') ? path : path)
      } else if (trackEl) {
        trackClick((trackEl.getAttribute('data-track') || trackEl.textContent || '').slice(0, 80))
      }
    }
    document.addEventListener('click', onDocClick, true)
    return () => document.removeEventListener('click', onDocClick, true)
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent">
      <FilmGrain />
      <Navbar />

      <Component {...pageProps} />

      {!isAdminRoute ? <SiteFooter /> : null}

      <SearchOverlay />
      <QuickViewModal />
      <CartPanel />
      <ProfilePanel />
      <ToastViewport />
    </div>
  )
}

export default function App({ Component, pageProps }) {
  return (
    <StoreProvider>
      <AppShell Component={Component} pageProps={pageProps} />
    </StoreProvider>
  )
}
