'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  ArrowLeft, Search, MapPin, Clock, CheckCircle2, AlertTriangle, XCircle,
  Loader2, ShieldCheck, ShieldAlert, ShieldX, Sparkles, Building2, User, Share2
} from 'lucide-react'
import {
  type Issue, ISSUE_TYPE_META, STATUS_META, AI_RESULT_META,
  formatRelative, formatDate,
} from '@/lib/types'
import { LocationMapPicker } from './LocationMapPicker'

interface TrackPageProps {
  initialIssueId?: string
  onBack: () => void
}

export function TrackPage({ initialIssueId, onBack }: TrackPageProps) {
  const [searchId, setSearchId] = useState(initialIssueId || '')
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [sampleIds, setSampleIds] = useState<string[]>([])

  const lookup = async (idToSearch: string) => {
    if (!idToSearch.trim()) {
      toast.error('Please enter an Issue ID.')
      return
    }
    setLoading(true)
    setSearched(true)
    try {
      const resp = await fetch(`/api/issues/${encodeURIComponent(idToSearch.trim())}`)
      const data = await resp.json()
      if (!resp.ok || !data.success) {
        setIssue(null)
        toast.error(data.error || 'Issue not found')
        return
      }
      setIssue(data.issue)
    } catch (err) {
      console.error(err)
      toast.error('Failed to fetch issue')
      setIssue(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch('/api/issues?limit=3')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.issues) && d.issues.length > 0) {
          const ids = d.issues.map((i: Issue) => i.issueId)
          setSampleIds(ids)
          if (!initialIssueId) {
            setSearchId(ids[0])
            lookup(ids[0])
          }
        }
      })
      .catch(() => {})

    let timer: ReturnType<typeof setTimeout> | undefined
    if (initialIssueId) {
      timer = setTimeout(() => {
        void lookup(initialIssueId)
      }, 0)
    }
    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [initialIssueId])

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-zinc-900 font-sans">
      {/* Top Navbar */}
      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto max-w-4xl px-4 h-16 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-zinc-700 font-medium hover:bg-zinc-100"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to home
          </Button>
          <div className="flex items-center gap-2">
            <img src="/logo.svg?v=2" alt="Civic Safe" className="w-7 h-7 rounded-md" />
            <span className="font-bold text-zinc-900 text-base">Civic Safe</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto max-w-2xl px-4 py-8 space-y-6">
        {/* Search Card Header */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-1.5">
            Report status lookup
          </p>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight mb-1">
            Check on a reported issue
          </h1>
          <p className="text-sm text-zinc-600 mb-4">
            Enter your reference ID to see officer updates, location details, and photo verification status.
          </p>

          <div className="flex gap-2">
            <Input
              placeholder="Enter ID (e.g. ISS-2026-0005)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') lookup(searchId) }}
              className="font-mono text-sm h-10 bg-[#F8F7F4] border-zinc-200 rounded-lg focus-visible:ring-[#0F766E]"
            />
            <Button
              onClick={() => lookup(searchId)}
              disabled={loading}
              className="h-10 px-5 bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-sm rounded-lg shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Look up'}
            </Button>
          </div>

          {/* Quick Demo Shortcuts */}
          {sampleIds.length > 0 && (
            <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-zinc-500">
              <span>Recent:</span>
              {sampleIds.map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    setSearchId(id)
                    lookup(id)
                  }}
                  className="font-mono text-[11px] bg-[#F8F7F4] hover:bg-zinc-200/70 text-zinc-700 px-2.5 py-0.5 rounded-md border border-zinc-200 transition-colors"
                >
                  {id}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-6 w-2/3" />
          </div>
        )}

        {/* Error State */}
        {!loading && searched && !issue && (
          <Alert className="bg-red-50 border-red-200 text-red-900 rounded-xl">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertTitle className="font-semibold">Report not found</AlertTitle>
            <AlertDescription className="text-xs text-red-700">
              No issue matched <code className="bg-red-100 font-mono px-1 py-0.5 rounded">{searchId}</code>. Check the reference ID format (for example, <code className="bg-red-100 font-mono px-1 py-0.5 rounded">ISS-2026-0005</code>).
            </AlertDescription>
          </Alert>
        )}

        {/* Main Issue Details View */}
        {!loading && issue && <IssueDetailView issue={issue} />}
      </div>
    </div>
  )
}

function IssueDetailView({ issue }: { issue: Issue }) {
  const typeMeta = ISSUE_TYPE_META[issue.type] || ISSUE_TYPE_META.other
  const statusMeta = STATUS_META[issue.status] || STATUS_META.pending
  const aiMeta = AI_RESULT_META[issue.aiResult] || AI_RESULT_META.real

  const AiIcon = issue.aiResult === 'real' ? ShieldCheck
    : issue.aiResult === 'uncertain' ? ShieldAlert : ShieldX

  const steps = [
    { key: 'pending', label: 'Reported' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
  ]

  const currentStepIdx = issue.status === 'resolved' ? 2 : issue.status === 'in_progress' ? 1 : 0

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 flex-wrap">
          <div>
            <div className="font-mono font-medium text-xs text-zinc-500">{issue.issueId}</div>
            <div className="flex items-center gap-2 mt-1">
              <h2 className="text-xl font-bold text-zinc-900">{typeMeta.label}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(`${window.location.origin}/#track`)
                  toast.success(`Copied link for ${issue.issueId}`)
                }
              }}
              className="text-xs h-8 rounded-lg border-zinc-200"
            >
              <Share2 className="h-3.5 w-3.5 mr-1" /> Share
            </Button>
            <span
              className="text-xs font-medium px-3 py-1 rounded-full border inline-flex items-center gap-1.5"
              style={{ backgroundColor: statusMeta.bg, color: statusMeta.color, borderColor: statusMeta.color + '40' }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusMeta.color }} />
              <span className="capitalize">{statusMeta.label}</span>
            </span>
          </div>
        </div>

        {/* Status Progress Stepper */}
        <div className="bg-[#F8F7F4] border border-zinc-200 rounded-lg p-4">
          <div className="text-xs font-semibold text-zinc-700 mb-3">Repair progress</div>
          <div className="grid grid-cols-3 gap-2 relative">
            {steps.map((step, idx) => {
              const isCompleted = idx <= currentStepIdx
              const isCurrent = idx === currentStepIdx
              return (
                <div key={step.key} className="text-center space-y-1 z-10">
                  <div
                    className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-semibold text-xs border-2 transition-all ${
                      isCompleted
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-zinc-400 border-zinc-200'
                    }`}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  <div className={`text-xs font-medium ${isCurrent ? 'text-[#0F766E] font-semibold' : 'text-zinc-500'}`}>
                    {step.label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Reported Photo */}
        <div className="relative rounded-lg overflow-hidden bg-zinc-950 max-h-72 flex items-center justify-center border border-zinc-200">
          <img
            src={issue.photoUrl}
            alt={issue.issueId}
            className="w-full max-h-72 object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${issue.type}.svg`
            }}
          />
        </div>

        {/* Verification Audit Box */}
        <div
          className="p-3.5 rounded-lg border flex items-start gap-3"
          style={{ backgroundColor: aiMeta.bg, borderColor: aiMeta.color + '35' }}
        >
          <AiIcon className="h-4 w-4 shrink-0 mt-0.5" style={{ color: aiMeta.color }} />
          <div>
            <div className="font-semibold text-xs" style={{ color: aiMeta.color }}>
              {aiMeta.label} · {Math.round(issue.aiConfidence * 100)}% confidence
            </div>
            <p className="text-xs opacity-90 mt-0.5 leading-relaxed" style={{ color: aiMeta.color }}>
              Checked on {formatDate(issue.aiCheckedAt)} · Verified for photo authenticity and civic relevance.
            </p>
          </div>
        </div>

        {/* Details List */}
        <div className="bg-[#F8F7F4] rounded-lg p-4 border border-zinc-200 space-y-2.5 text-xs">
          {issue.description && (
            <div className="pb-2.5 border-b border-zinc-200/80">
              <span className="font-semibold text-zinc-900 block mb-0.5">Description</span>
              <span className="text-zinc-600 leading-relaxed">{issue.description}</span>
            </div>
          )}

          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-200/80">
            <span className="text-zinc-500 font-medium flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#0F766E]" /> Location
            </span>
            <span className="font-medium text-zinc-900 text-right">{issue.address || issue.ward}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-500 font-medium flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#0F766E]" /> Reported by
            </span>
            <span className="font-medium text-zinc-900">{issue.authorName} · {formatRelative(issue.createdAt)}</span>
          </div>
        </div>

        {/* Interactive Location Map Preview */}
        <LocationMapPicker
          lat={issue.lat}
          lng={issue.lng}
          address={issue.address || undefined}
          ward={issue.ward}
          interactive={false}
          heightClass="h-44"
        />
      </div>

      {/* Officer Resolution Note Alert */}
      {issue.status === 'resolved' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-emerald-950 space-y-1">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Resolved by municipal team
          </div>
          <p className="text-xs text-emerald-900 leading-relaxed">
            {issue.resolutionNote || 'Municipality field team dispatched and completed repairs on-site.'}
          </p>
          {issue.resolvedAt && (
            <div className="text-[11px] font-medium text-emerald-700 pt-1">
              Resolved on {formatDate(issue.resolvedAt)}
            </div>
          )}
        </div>
      )}

      {/* Timeline Section */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="font-semibold text-sm text-zinc-900 flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-[#0F766E]" /> Activity timeline
        </div>

        {issue.timeline && issue.timeline.length > 0 ? (
          <div className="space-y-4">
            {issue.timeline.map((ev, idx) => {
              const meta = STATUS_META[ev.toStatus as keyof typeof STATUS_META]
              return (
                <div key={ev.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center border shrink-0"
                      style={{ backgroundColor: meta?.bg || '#F1F0EC', borderColor: (meta?.color || '#71717A') + '40' }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: meta?.color || '#71717A' }}
                      />
                    </div>
                    {idx < issue.timeline!.length - 1 && <div className="w-px flex-1 bg-zinc-200 my-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="font-semibold text-xs text-zinc-900 capitalize">
                      {ev.toStatus.replace('_', ' ')}
                    </div>
                    {ev.note && <div className="text-xs text-zinc-600 mt-0.5">{ev.note}</div>}
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {formatDate(ev.createdAt)} · {ev.actor}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-xs text-zinc-500">No activity events logged yet.</p>
        )}
      </div>
    </div>
  )
}
