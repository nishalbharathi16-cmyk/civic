'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Camera, MapPin, Search, ArrowRight, ShieldCheck, Clock, CheckCircle2,
} from 'lucide-react'
import { type Issue, ISSUE_TYPE_META, STATUS_META, formatRelative } from '@/lib/types'

interface CitizenHomeProps {
  onReport: () => void
  onTrack: (issueId?: string) => void
  onAdminLogin: () => void
  onExploreFeed?: () => void
}

interface PublicStats {
  total: number
  resolved: number
  inProgress: number
}

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-rose-500',
  in_progress: 'bg-amber-500',
  resolved: 'bg-emerald-600',
  rejected: 'bg-zinc-400',
}

export function CitizenHome({ onReport, onTrack, onAdminLogin, onExploreFeed }: CitizenHomeProps) {
  const [trackInput, setTrackInput] = useState('')
  const [stats, setStats] = useState<PublicStats | null>(null)
  const [recentIssues, setRecentIssues] = useState<Issue[]>([])

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.stats) {
          setStats({
            total: d.stats.total ?? 0,
            resolved: d.stats.resolved ?? 0,
            inProgress: d.stats.inProgress ?? 0,
          })
        }
      })
      .catch(() => {})

    fetch('/api/issues?limit=4')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.issues)) {
          setRecentIssues(d.issues as Issue[])
        }
      })
      .catch(() => {})
  }, [])

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault()
    onTrack(trackInput.trim() || undefined)
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-zinc-900 font-sans">
      {/* Top Bar */}
      <header className="border-b border-zinc-200/80 bg-[#F8F7F4]/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExploreFeed || onReport}
            className="flex items-center gap-2.5 text-left"
          >
            <img src="/logo.svg?v=2" alt="Civic Safe" className="w-8 h-8 rounded-lg" />
            <span className="text-lg font-bold tracking-tight text-zinc-900">
              Civic Safe
            </span>
          </button>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onExploreFeed || onReport}
              className="text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200/60"
            >
              Feed
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTrack()}
              className="text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200/60"
            >
              Track report
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onAdminLogin}
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60 hidden sm:inline-flex"
            >
              Officer login
            </Button>
            <Button
              size="sm"
              onClick={onReport}
              className="ml-1 bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-sm rounded-lg px-3.5"
            >
              Report issue
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Direct Message & Actions */}
          <div className="lg:col-span-6 space-y-6 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Chennai Municipal Wards · Issue Portal
            </p>

            <h1 className="text-4xl sm:text-5xl font-semibold text-zinc-900 tracking-tight leading-[1.12]">
              Report street and neighborhood issues directly to ward officers.
            </h1>

            <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
              Upload a clear photo of a pothole, uncollected waste, broken streetlight, or water leak. Each upload is verified automatically for civic relevance and authenticity before reaching the repair queue.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                onClick={onReport}
                className="h-11 px-5 bg-[#0F766E] hover:bg-[#115E59] text-white font-medium rounded-lg"
              >
                <Camera className="h-4 w-4 mr-2" /> Report a problem
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={onExploreFeed || onReport}
                className="h-11 px-5 border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 font-medium rounded-lg"
              >
                Browse recent reports
              </Button>
            </div>

            {/* Quick Track Lookup */}
            <div className="pt-2">
              <label htmlFor="quick-track-input" className="block text-xs font-medium text-zinc-500 mb-1.5">
                Already reported an issue? Check its status
              </label>
              <form
                onSubmit={handleQuickTrack}
                className="max-w-md flex items-center gap-2 bg-white p-1.5 rounded-lg border border-zinc-300 focus-within:border-[#0F766E] focus-within:ring-1 focus-within:ring-[#0F766E]"
              >
                <Search className="h-4 w-4 text-zinc-400 ml-2 shrink-0" />
                <Input
                  id="quick-track-input"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter ID (e.g. ISS-2026-0005)"
                  className="border-0 shadow-none focus-visible:ring-0 h-8 text-sm font-mono bg-transparent px-1"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  className="h-8 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium shrink-0"
                >
                  Track
                </Button>
              </form>
            </div>

            {/* Plain Stats Line */}
            {stats && (
              <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-zinc-200 text-sm text-zinc-600">
                <div>
                  <span className="font-semibold text-zinc-900">{stats.total}</span> reports filed
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span><strong className="font-semibold text-zinc-900">{stats.inProgress}</strong> in progress</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span><strong className="font-semibold text-zinc-900">{stats.resolved}</strong> resolved</span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Local Reports Board */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-zinc-200 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">Recent neighborhood reports</h2>
                  <p className="text-xs text-zinc-500">Live updates from citizens and ward officers</p>
                </div>
                <button
                  type="button"
                  onClick={onExploreFeed || onReport}
                  className="text-xs font-medium text-[#0F766E] hover:underline flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="divide-y divide-zinc-100">
                {recentIssues.length === 0 ? (
                  [
                    { issueId: 'ISS-2026-0001', type: 'pothole', address: 'Velachery Main Road, Ward 12', status: 'pending', photoUrl: '/uploads/placeholder-pothole.svg', createdAt: new Date().toISOString() },
                    { issueId: 'ISS-2026-0002', type: 'garbage', address: 'T. Nagar Bus Stand, Ward 08', status: 'in_progress', photoUrl: '/uploads/placeholder-garbage.svg', createdAt: new Date().toISOString() },
                    { issueId: 'ISS-2026-0003', type: 'light', address: 'Anna Nagar 2nd Ave, Ward 15', status: 'resolved', photoUrl: '/uploads/placeholder-light.svg', createdAt: new Date().toISOString() },
                    { issueId: 'ISS-2026-0004', type: 'water', address: 'Adyar LB Road, Ward 12', status: 'pending', photoUrl: '/uploads/placeholder-water.svg', createdAt: new Date().toISOString() },
                  ].map((item) => {
                    const typeMeta = ISSUE_TYPE_META[item.type as keyof typeof ISSUE_TYPE_META] || ISSUE_TYPE_META.other
                    const statusMeta = STATUS_META[item.status as keyof typeof STATUS_META] || STATUS_META.pending
                    return (
                      <button
                        key={item.issueId}
                        type="button"
                        onClick={() => onTrack(item.issueId)}
                        className="w-full px-5 py-3.5 flex items-center gap-3.5 hover:bg-zinc-50 transition-colors text-left"
                      >
                        <img
                          src={item.photoUrl}
                          alt={typeMeta.label}
                          className="w-14 h-14 rounded-lg object-cover bg-zinc-100 shrink-0 border border-zinc-200"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-zinc-900 truncate">{typeMeta.label}</span>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 shrink-0">
                              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[item.status] || 'bg-zinc-400'}`} />
                              {statusMeta.label}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-500 truncate mt-0.5 flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0 text-zinc-400" />
                            <span className="truncate">{item.address}</span>
                          </div>
                          <div className="text-[11px] font-mono text-zinc-400 mt-1">{item.issueId}</div>
                        </div>
                      </button>
                    )
                  })
                ) : (
                  recentIssues.map((item) => {
                    const typeMeta = ISSUE_TYPE_META[item.type] || ISSUE_TYPE_META.other
                    const statusMeta = STATUS_META[item.status] || STATUS_META.pending
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onTrack(item.issueId)}
                        className="w-full px-5 py-3.5 flex items-center gap-3.5 hover:bg-zinc-50 transition-colors text-left"
                      >
                        <img
                          src={item.photoUrl}
                          alt={item.description || typeMeta.label}
                          className="w-14 h-14 rounded-lg object-cover bg-zinc-100 shrink-0 border border-zinc-200"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${item.type}.svg`
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-zinc-900 truncate">
                              {item.description ? item.description : typeMeta.label}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 shrink-0">
                              <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[item.status] || 'bg-zinc-400'}`} />
                              {statusMeta.label}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-500 truncate mt-0.5 flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0 text-zinc-400" />
                            <span className="truncate">{item.address || item.ward}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-2">
                            <span className="font-mono">{item.issueId}</span>
                            <span>·</span>
                            <span>{formatRelative(item.createdAt)}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Process Strip */}
      <section className="border-t border-zinc-200 bg-white">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#0F766E]">1. Take a photo</div>
              <h3 className="text-base font-semibold text-zinc-900">Pinpoint the issue</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Upload a photo from your phone or computer. Your GPS coordinates are filled in automatically so crews know the exact spot.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#0F766E]">2. Automatic photo check</div>
              <h3 className="text-base font-semibold text-zinc-900">Real civic issues only</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Uploaded photos are checked in seconds to block AI-generated fakes and non-civic images, keeping the queue focused on real street repairs.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#0F766E]">3. Track to completion</div>
              <h3 className="text-base font-semibold text-zinc-900">Follow ward progress</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Get a reference number like <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">ISS-2026-0005</code> and see when officers start work or resolve it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-[#F8F7F4] py-8">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2 text-zinc-800 font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
            <span>Civic Safe</span>
            <span className="text-zinc-400 font-normal">· Public issue reporting</span>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={onReport} className="hover:text-zinc-900">Report issue</button>
            <button type="button" onClick={() => onTrack()} className="hover:text-zinc-900">Track status</button>
            <button type="button" onClick={onAdminLogin} className="hover:text-zinc-900">Officer portal</button>
          </div>
        </div>
      </footer>
    </div>
  )
}
