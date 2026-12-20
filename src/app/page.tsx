'use client'

import { useState, useEffect, useCallback } from 'react'
import { CitizenHome } from '@/components/citizen/CitizenHome'
import { CivicFeed } from '@/components/citizen/CivicFeed'
import { TrackPage } from '@/components/citizen/TrackPage'
import { AdminLogin } from '@/components/admin/AdminLogin'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import type { AdminUser } from '@/lib/types'

type View =
  | 'landing'       // Landing page with Sign In / Sign Up & How It Works (default)
  | 'feed'          // Instagram-style public feed
  | 'track'         // Track an issue by ID
  | 'admin-login'
  | 'admin-dashboard'

interface AppState {
  view: View
  trackIssueId?: string
  adminUser?: AdminUser
  openReport?: boolean
}

export default function Home() {
  const [state, setState] = useState<AppState>({ view: 'landing' })

  // ── Sync view with URL hash ─────────────────────────────
  // Supported hashes: #landing, #feed, #report, #track, #admin
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'track') setState(s => ({ ...s, view: 'track', openReport: false }))
      else if (hash === 'report') setState(s => ({ ...s, view: 'feed', openReport: true }))
      else if (hash === 'feed') setState(s => ({ ...s, view: 'feed', openReport: false }))
      else if (hash === 'admin') setState(s => ({ ...s, view: s.adminUser ? 'admin-dashboard' : 'admin-login' }))
      else if (hash === 'landing' || hash === '') setState(s => ({ ...s, view: 'landing', openReport: false }))
    }
    applyHash()
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
  }, [])

  const setView = useCallback((view: View, extras: Partial<AppState> = {}) => {
    setState(s => ({ ...s, view, ...extras }))
    const hashMap: Record<View, string> = {
      landing: '',
      feed: extras.openReport ? 'report' : 'feed',
      track: 'track',
      'admin-login': 'admin',
      'admin-dashboard': 'admin',
    }
    const newHash = hashMap[view]
    if (window.location.hash.replace('#', '') !== newHash) {
      history.replaceState(null, '', newHash ? `#${newHash}` : window.location.pathname)
    }
  }, [])

  const goLanding = () => setView('landing', { openReport: false })
  const goFeed = () => setView('feed', { openReport: false })
  const goReport = () => setView('feed', { openReport: true })
  const goTrack = (issueId?: string) => setView('track', { trackIssueId: issueId, openReport: false })
  const goAdminLogin = () => setView('admin-login', { openReport: false })

  const handleAdminLogin = (user: AdminUser) => {
    setView('admin-dashboard', { adminUser: user })
  }

  const handleAdminLogout = () => {
    setView('landing', { adminUser: undefined })
  }

  switch (state.view) {
    case 'landing':
      return (
        <CitizenHome
          onReport={goReport}
          onTrack={goTrack}
          onAdminLogin={goAdminLogin}
          onExploreFeed={goFeed}
        />
      )

    case 'feed':
      return (
        <CivicFeed
          onAdminLogin={goAdminLogin}
          onTrack={goTrack}
          onHome={goLanding}
          initialOpenReport={state.openReport}
        />
      )

    case 'track':
      return <TrackPage initialIssueId={state.trackIssueId} onBack={goLanding} />

    case 'admin-login':
      return <AdminLogin onBack={goLanding} onLogin={handleAdminLogin} />

    case 'admin-dashboard':
      return state.adminUser ? (
        <AdminDashboard user={state.adminUser} onLogout={handleAdminLogout} />
      ) : (
        <AdminLogin onBack={goLanding} onLogin={handleAdminLogin} />
      )

    default:
      return (
        <CitizenHome
          onReport={goFeed}
          onTrack={goTrack}
          onAdminLogin={goAdminLogin}
          onExploreFeed={goFeed}
        />
      )
  }
}
