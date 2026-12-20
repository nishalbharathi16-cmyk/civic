'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import {
  Heart, MessageCircle, Send, Bookmark, MoreHorizontal,
  MapPin, ShieldCheck, Home, Search, PlusSquare, User,
  Loader2, Verified, Clock, AlertTriangle, XCircle, CheckCircle2,
  ChevronLeft, Settings, Bookmark as BookmarkIcon, Compass, Sparkles,
  LayoutGrid, AlertCircle, Trash2, Lightbulb, Droplet, TreePine,
  PlusCircle, Trophy, Plus, X, Pencil, Check,
} from 'lucide-react'
import {
  type Issue, type IssueType, type IssueStatus, type IssueComment,
  ISSUE_TYPE_META, STATUS_META, AI_RESULT_META,
  formatRelative, getAvatarColor,
} from '@/lib/types'
import { useCitizenIdentity, AVATAR_OPTIONS } from './useCitizenIdentity'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CreatePostModal } from './CreatePostModal'
import { PostDetailModal } from './PostDetailModal'
import { LeaderboardModal } from './LeaderboardModal'
import { ImageDetailsModal } from './ImageDetailsModal'



type Tab = 'home' | 'explore' | 'profile'
type SortBy = 'latest' | 'top'

interface CivicFeedProps {
  onAdminLogin: () => void
  onTrack?: (issueId?: string) => void
  onHome?: () => void
  initialOpenReport?: boolean
}

const ALL_TAB: IssueType | 'all' = 'all'

const STORY_RINGS: { type: IssueType | 'all'; label: string; icon: React.ReactNode }[] = [
  { type: 'all', label: 'All', icon: <LayoutGrid className="h-6 w-6" /> },
  { type: 'pothole', label: 'Potholes', icon: <AlertCircle className="h-6 w-6" /> },
  { type: 'garbage', label: 'Garbage', icon: <Trash2 className="h-6 w-6" /> },
  { type: 'light', label: 'Lights', icon: <Lightbulb className="h-6 w-6" /> },
  { type: 'water', label: 'Water', icon: <Droplet className="h-6 w-6" /> },
  { type: 'other', label: 'Other', icon: <TreePine className="h-6 w-6" /> },
]


export function CivicFeed({ onAdminLogin, onTrack, onHome, initialOpenReport }: CivicFeedProps) {
  const { deviceId, handle, avatar, updateHandle, updateAvatar } = useCitizenIdentity()
  const [tab, setTab] = useState<Tab>('home')
  const [filterType, setFilterType] = useState<IssueType | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'in_progress' | 'resolved'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('latest')
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [detailsIssue, setDetailsIssue] = useState<Issue | null>(null)
  const [createOpen, setCreateOpen] = useState(Boolean(initialOpenReport))
  const [leaderboardOpen, setLeaderboardOpen] = useState(false)
  const [myPosts, setMyPosts] = useState<Issue[]>([])



  const loadFeed = useCallback(async () => {
    if (!deviceId) return
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('deviceId', deviceId)
      if (filterType !== 'all') params.set('type', filterType)
      if (filterStatus !== 'all') params.set('status', filterStatus)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      params.set('limit', '100')
      const res = await fetch(`/api/issues?${params.toString()}`)
      const data = await res.json()
      if (data.success) {
        let list = data.issues as Issue[]
        if (sortBy === 'top') {
          list = [...list].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
        }
        setIssues(list)
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to load feed')
    } finally {
      setLoading(false)
    }
  }, [deviceId, filterType, filterStatus, searchQuery, sortBy])

  const loadMyPosts = useCallback(async () => {
    if (!deviceId || !handle) return
    try {
      const params = new URLSearchParams()
      params.set('deviceId', deviceId)
      params.set('authorName', handle)
      params.set('limit', '100')
      const res = await fetch(`/api/issues?${params.toString()}`)
      const data = await res.json()
      if (data.success) setMyPosts(data.issues as Issue[])
    } catch (err) {
      console.error(err)
    }
  }, [deviceId, handle])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (tab === 'home' || tab === 'explore') void loadFeed()
      if (tab === 'profile') void loadMyPosts()
    }, 0)
    return () => clearTimeout(timer)
  }, [tab, loadFeed, loadMyPosts])

  // Poll feed every 20s for new posts
  useEffect(() => {
    const interval = setInterval(() => {
      if (tab === 'home' || tab === 'explore') loadFeed()
    }, 20000)
    return () => clearInterval(interval)
  }, [tab, loadFeed])

  const handleLike = async (issueId: string) => {
    if (!deviceId) return
    // Optimistic
    setIssues(prev => prev.map(i =>
      i.issueId === issueId
        ? { ...i, likedByMe: !i.likedByMe, likesCount: (i.likesCount || 0) + (i.likedByMe ? -1 : 1) }
        : i
    ))
    try {
      await fetch(`/api/issues/${issueId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      })
    } catch (err) {
      console.error(err)
      // revert on error
      setIssues(prev => prev.map(i =>
        i.issueId === issueId
          ? { ...i, likedByMe: !i.likedByMe, likesCount: (i.likesCount || 0) + (i.likedByMe ? -1 : 1) }
          : i
      ))
    }
  }

  const handleNewPost = () => {
    if (tab === 'home' || tab === 'explore') loadFeed()
    if (tab === 'profile') loadMyPosts()
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top Header Bar ───────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Logo */}
          <button
            onClick={() => {
              if (tab !== 'home') setTab('home')
              else if (onHome) onHome()
            }}
            className="flex items-center gap-2 font-bold text-lg text-zinc-900 tracking-tight shrink-0"
            title="Civic Safe"
          >
            <img src="/logo.svg?v=2" alt="Civic Safe" className="w-8 h-8 rounded-lg" />
            <span>Civic Safe</span>
          </button>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                placeholder="Search by street, area, or issue ID..."
                className="w-full h-9 pl-10 pr-8 bg-[#F8F7F4] border border-zinc-200 rounded-lg text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:bg-zinc-200"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="hidden sm:inline-flex bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs rounded-lg h-9 px-3.5"
            >
              <Plus className="h-4 w-4 mr-1" /> Report issue
            </Button>

            {onTrack && (
              <button
                onClick={() => onTrack()}
                className="hidden sm:inline-flex px-2.5 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-700 transition-colors items-center gap-1.5"
                title="Track issue by ID"
              >
                <Search className="h-3.5 w-3.5 text-zinc-500" /> Track
              </button>
            )}

            <button
              onClick={() => setLeaderboardOpen(true)}
              className="p-2 hover:bg-zinc-100 text-zinc-600 rounded-lg transition-colors"
              title="Neighborhood Leaderboard"
            >
              <Trophy className="h-4.5 w-4.5" />
            </button>

            <button
              onClick={onAdminLogin}
              className="hidden md:inline-flex px-2.5 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-700 transition-colors"
            >
              Officer login
            </button>

            <button
              onClick={() => setTab('profile')}
              className="p-0.5 rounded-full hover:opacity-80 transition-opacity"
              title="Your profile"
            >
              <div className="h-8 w-8 rounded-full bg-[#F1F0EC] flex items-center justify-center text-base border border-zinc-200">
                {avatar || '🦊'}
              </div>
            </button>
          </div>
        </div>
      </header>


      {/* ── Main content area ───────────────────────────────────── */}
      <main className="flex-1 pb-16 sm:pb-4">
        {tab === 'home' && (
          <HomeFeed
            issues={issues}
            loading={loading}
            deviceId={deviceId}
            filterType={filterType}
            setFilterType={setFilterType}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onLike={handleLike}
            onOpenPost={(id) => setSelectedIssueId(id)}
            onOpenDetails={(issue) => setDetailsIssue(issue)}
            onCreate={() => setCreateOpen(true)}
            onClearFilters={() => {
              setFilterType('all')
              setFilterStatus('all')
              setSearchQuery('')
            }}
          />
        )}

        {tab === 'explore' && (
          <ExploreGrid issues={issues} loading={loading} onOpenPost={(id) => setSelectedIssueId(id)} />
        )}
        {tab === 'profile' && (
          <ProfilePanel
            handle={handle}
            avatar={avatar}
            myPosts={myPosts}
            loading={loading}
            onUpdateHandle={updateHandle}
            onUpdateAvatar={updateAvatar}
            onOpenPost={(id) => setSelectedIssueId(id)}
            onCreate={() => setCreateOpen(true)}
            onSwitchToFeed={() => setTab('home')}
          />
        )}
      </main>

      {/* ── Fixed Bottom Navigation Bar ──────────────────────────────── */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-zinc-200">
        <div className="mx-auto max-w-md h-16 grid grid-cols-5 items-center justify-items-center relative px-2">
          {/* 1. Feed */}
          <button
            onClick={() => setTab('home')}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors',
              tab === 'home' ? 'text-[#0F766E] font-semibold' : 'text-zinc-500 hover:text-zinc-900'
            )}
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="text-[11px]">Feed</span>
          </button>

          {/* 2. Explore */}
          <button
            onClick={() => setTab('explore')}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors',
              tab === 'explore' ? 'text-[#0F766E] font-semibold' : 'text-zinc-500 hover:text-zinc-900'
            )}
          >
            <Compass className="h-5 w-5" />
            <span className="text-[11px]">Explore</span>
          </button>

          {/* 3. Center Raised (+) Button */}
          <div className="relative -translate-y-3">
            <button
              onClick={() => setCreateOpen(true)}
              className="w-12 h-12 rounded-full bg-[#0F766E] text-white flex items-center justify-center shadow-md border-4 border-white hover:bg-[#115E59] transition-colors"
              title="Report an issue"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </button>
          </div>

          {/* 4. Ranks */}
          <button
            onClick={() => setLeaderboardOpen(true)}
            className="flex flex-col items-center gap-1 text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <Trophy className="h-5 w-5" />
            <span className="text-[11px]">Ranks</span>
          </button>

          {/* 5. Profile */}
          <button
            onClick={() => setTab('profile')}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors',
              tab === 'profile' ? 'text-[#0F766E] font-semibold' : 'text-zinc-500 hover:text-zinc-900'
            )}
          >
            <User className="h-5 w-5" />
            <span className="text-[11px]">Profile</span>
          </button>
        </div>
      </nav>


      {/* ── Desktop right rail tabs (hidden on mobile) ─────────── */}
      {/* For now we use top header buttons instead, this is just to keep desktop layout clean */}

      {/* ── Modals ─────────────────────────────────────────────── */}
      {createOpen && (
        <CreatePostModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmitted={handleNewPost}
          onTrack={(id) => onTrack?.(id)}
          deviceId={deviceId}
          handle={handle}
          avatar={avatar}
        />
      )}

      {selectedIssueId && (
        <PostDetailModal
          issueId={selectedIssueId}
          deviceId={deviceId}
          currentHandle={handle}
          currentAvatar={avatar}
          onClose={() => setSelectedIssueId(null)}
        />
      )}

      {detailsIssue && (
        <ImageDetailsModal
          issue={detailsIssue}
          open={!!detailsIssue}
          onClose={() => setDetailsIssue(null)}
          onOpenFullPost={() => {
            const id = detailsIssue?.issueId
            setDetailsIssue(null)
            if (id) setSelectedIssueId(id)
          }}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          open={leaderboardOpen}
          onClose={() => setLeaderboardOpen(false)}
        />
      )}
    </div>


  )
}

// ─── Home Feed ──────────────────────────────────────────────────────
function HomeFeed({
  issues, loading, deviceId, filterType, setFilterType, filterStatus, setFilterStatus,
  sortBy, setSortBy, onLike, onOpenPost, onOpenDetails, onCreate, onClearFilters,
}: {
  issues: Issue[]
  loading: boolean
  deviceId: string
  filterType: IssueType | 'all'
  setFilterType: (t: IssueType | 'all') => void
  filterStatus: 'all' | 'pending' | 'in_progress' | 'resolved'
  setFilterStatus: (s: 'all' | 'pending' | 'in_progress' | 'resolved') => void
  sortBy: SortBy
  setSortBy: (s: SortBy) => void
  onLike: (id: string) => void
  onOpenPost: (id: string) => void
  onOpenDetails: (issue: Issue) => void
  onCreate: () => void
  onClearFilters: () => void
}) {

  return (
    <div className="mx-auto max-w-2xl px-0 sm:px-4 py-0 sm:py-4">
      {/* ── Category Filter Row ── */}
      <div className="bg-white border border-zinc-200 sm:rounded-xl py-3.5 px-4 mb-4">
        <div className="flex gap-4 overflow-x-auto no-scrollbar justify-start sm:justify-center">
          {STORY_RINGS.map((s) => {
            const isActive = filterType === s.type
            return (
              <button
                key={s.type}
                onClick={() => setFilterType(s.type)}
                className="flex flex-col items-center gap-1.5 shrink-0 group"
              >
                <div
                  className={cn(
                    'h-12 w-12 rounded-full flex items-center justify-center transition-all',
                    isActive
                      ? 'bg-[#E6F4F1] border-2 border-[#0F766E] text-[#0F766E]'
                      : 'bg-[#F8F7F4] border border-zinc-200 text-zinc-600 hover:border-zinc-400'
                  )}
                >
                  {s.icon}
                </div>
                <span
                  className={cn(
                    'text-xs',
                    isActive ? 'text-[#0F766E] font-semibold' : 'text-zinc-600 font-medium'
                  )}
                >
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Status Filter Chips + Sort Row ── */}
      <div className="px-4 sm:px-0 mb-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All', dot: '' },
              { id: 'pending', label: 'Pending', dot: 'bg-rose-500' },
              { id: 'in_progress', label: 'In progress', dot: 'bg-amber-500' },
              { id: 'resolved', label: 'Resolved', dot: 'bg-emerald-600' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id as 'all' | 'pending' | 'in_progress' | 'resolved')}
                className={cn(
                  'text-xs px-3 py-1 rounded-full font-medium border transition-colors shrink-0 inline-flex items-center gap-1.5',
                  filterStatus === st.id
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                )}
              >
                {st.dot && <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />}
                {st.label}
              </button>
            ))}
          </div>

          <div className="bg-white p-0.5 rounded-lg flex items-center gap-0.5 border border-zinc-200 ml-auto">
            <button
              onClick={() => setSortBy('latest')}
              className={cn(
                'text-xs px-3 py-1 rounded-md font-medium transition-colors',
                sortBy === 'latest'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              )}
            >
              Latest
            </button>
            <button
              onClick={() => setSortBy('top')}
              className={cn(
                'text-xs px-3 py-1 rounded-md font-medium transition-colors',
                sortBy === 'top'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              )}
            >
              Most upvoted
            </button>
          </div>
        </div>

        <div className="text-xs text-zinc-500">
          {loading ? 'Loading nearby reports…' : `${issues.length} report${issues.length === 1 ? '' : 's'} nearby`}
        </div>
      </div>


      {/* ── Feed posts ── */}
      <div className="space-y-0 sm:space-y-6 mt-0 sm:mt-0">
        {loading && issues.length === 0 ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => <PostSkeleton key={i} />)}
          </div>
        ) : issues.length === 0 ? (
          <EmptyFeed onCreate={onCreate} onClearFilters={onClearFilters} />
        ) : (
          issues.map(issue => (
            <PostCard
              key={issue.id}
              issue={issue}
              onLike={() => onLike(issue.issueId)}
              onOpen={() => onOpenPost(issue.issueId)}
              onOpenDetails={() => onOpenDetails(issue)}
            />
          ))

        )}
      </div>

      <div className="h-16 sm:h-4" />
    </div>
  )
}

// ─── Post Card (Instagram-style) ───────────────────────────────────
function PostCard({
  issue, onLike, onOpen, onOpenDetails,
}: {
  issue: Issue
  onLike: () => void
  onOpen: () => void
  onOpenDetails: () => void
}) {

  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [localComments, setLocalComments] = useState<IssueComment[]>(issue.comments || [])
  const [commentsCount, setCommentsCount] = useState(issue.commentsCount || 0)

  const typeMeta = ISSUE_TYPE_META[issue.type]
  const statusMeta = STATUS_META[issue.status]
  const aiMeta = AI_RESULT_META[issue.aiResult]

  const handleQuickComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/issues/${issue.issueId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: commentText,
          authorName: localStorage.getItem('citizen_handle') || 'anonymous_citizen',
          authorAvatar: localStorage.getItem('citizen_avatar') || '🦊',
        }),
      })
      const data = await res.json()
      if (data.success) {
        setLocalComments([...localComments, data.comment])
        setCommentsCount(data.commentsCount)
        setCommentText('')
      } else {
        toast.error(data.error || 'Failed to comment')
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to comment')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <article className="bg-white border-y sm:border border-zinc-200 sm:rounded-xl overflow-hidden">
      {/* Header: avatar + handle + location + menu */}
      <header className="flex items-center gap-3 px-4 py-3">
        <button onClick={onOpen} className="shrink-0">
          <div className={cn(
            'h-9 w-9 rounded-full flex items-center justify-center text-base border border-zinc-200/60',
            getAvatarColor(issue.authorName)
          )}>
            {issue.authorAvatar}
          </div>
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <button onClick={onOpen} className="font-semibold text-sm text-zinc-900 truncate hover:underline">
              {issue.authorName}
            </button>
            <span className="text-zinc-300 text-xs">·</span>
            <span className="text-xs text-zinc-500">{formatRelative(issue.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-zinc-500 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-zinc-400" />
            <span className="truncate">{issue.address || `Lat ${issue.lat.toFixed(3)}, Lng ${issue.lng.toFixed(3)}`}</span>
          </div>
        </div>
        <button
          onClick={onOpenDetails}
          className="p-1.5 hover:bg-zinc-100 text-zinc-500 rounded-md transition-colors"
          title="View photo and verification details"
          aria-label="More options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

      </header>

      {/* Photo */}
      <button onClick={onOpen} className="block w-full bg-zinc-100 relative">
        <img
          src={issue.photoUrl}
          alt={`${typeMeta.label} reported at ${issue.address || 'location'}`}
          className="w-full aspect-square object-cover"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${issue.type}.svg`
          }}
        />

        {/* Top-left: quiet type pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-zinc-950/70 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-md">
          <span className="font-medium">{typeMeta.label}</span>
        </div>
        {/* Bottom-right: clean status pill */}
        <div
          className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs text-xs px-2.5 py-1 rounded-md font-medium shadow-xs border border-zinc-200/80"
          style={{ color: statusMeta.color }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: statusMeta.color }}
          />
          <span>{statusMeta.label}</span>
        </div>
      </button>

      {/* Action bar */}
      <div className="flex items-center gap-2 px-3 sm:px-4 pt-2">
        <button
          onClick={onLike}
          className="p-1.5 hover:opacity-60 transition-opacity"
          aria-label={issue.likedByMe ? 'Unlike' : 'Like'}
        >
          <Heart className={cn(
            'h-6 w-6 transition-all',
            issue.likedByMe ? 'fill-red-500 text-red-500 scale-105' : 'text-foreground'
          )} />
        </button>
        <button
          onClick={onOpen}
          className="p-1.5 hover:opacity-60 transition-opacity"
          aria-label="Comment"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
        <button
          onClick={async () => {
            const shareUrl = `${window.location.origin}/#track`
            try {
              if (navigator.share) {
                await navigator.share({
                  title: `Civic issue: ${typeMeta.label}`,
                  text: issue.description || `Issue ${issue.issueId}`,
                  url: shareUrl,
                })
              } else {
                await navigator.clipboard.writeText(shareUrl)
                toast.success('Link copied!')
              }
            } catch { /* user cancelled */ }
          }}
          className="p-1.5 hover:opacity-60 transition-opacity"
          aria-label="Share"
        >
          <Send className="h-6 w-6" />
        </button>
        <button
          className="ml-auto p-1.5 hover:opacity-60 transition-opacity"
          aria-label="Save"
        >
          <Bookmark className="h-6 w-6" />
        </button>
      </div>

      {/* Likes count */}
      <div className="px-3 sm:px-4 text-sm font-semibold">
        {(issue.likesCount || 0).toLocaleString()} like{(issue.likesCount || 0) === 1 ? '' : 's'}
      </div>

      {/* Caption */}
      {issue.description && (
        <div className="px-3 sm:px-4 text-sm mt-1">
          <button onClick={onOpen} className="font-semibold mr-1.5 hover:underline">{issue.authorName}</button>
          <span className="whitespace-pre-wrap break-words">{issue.description}</span>
        </div>
      )}

      {/* Issue ID line */}
      <div className="px-3 sm:px-4 mt-1">
        <button
          onClick={onOpen}
          className="text-[11px] font-mono text-[#0F766E] hover:underline"
        >
          {issue.issueId} · View status
        </button>
      </div>

      {/* Comments preview (first 2) */}
      {localComments.length > 0 && (
        <div className="px-3 sm:px-4 mt-1 space-y-0.5">
          {localComments.slice(-2).map(c => (
            <div key={c.id} className="text-sm">
              <span className="font-semibold mr-1.5">{c.authorName}</span>
              <span>{c.text}</span>
            </div>
          ))}
        </div>
      )}

      {commentsCount > localComments.length && (
        <button
          onClick={onOpen}
          className="px-3 sm:px-4 mt-1 text-xs text-muted-foreground hover:underline"
        >
          View all {commentsCount} comments
        </button>
      )}

      {/* Quick comment box */}
      <form onSubmit={handleQuickComment} className="flex items-center gap-2 px-3 sm:px-4 py-2.5 mt-1 border-t border-zinc-100">
        <div className="h-7 w-7 rounded-full bg-[#F1F0EC] border border-zinc-200 flex items-center justify-center text-sm shrink-0">
          {localStorage.getItem('citizen_avatar') || '🦊'}
        </div>
        <Input
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment…"
          className="flex-1 h-9 border-0 bg-transparent focus-visible:ring-0 text-sm"
          maxLength={500}
        />
        <Button
          type="submit"
          variant="ghost"
          size="sm"
          disabled={!commentText.trim() || submitting}
          className="text-[#0F766E] hover:text-[#115E59] font-semibold text-sm"
        >
          Post
        </Button>
      </form>
    </article>
  )
}

// ─── Explore Grid ──────────────────────────────────────────────────
function ExploreGrid({
  issues, loading, onOpenPost,
}: {
  issues: Issue[]
  loading: boolean
  onOpenPost: (id: string) => void
}) {
  if (loading && issues.length === 0) {
    return (
      <div className="mx-auto max-w-5xl p-2 grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="aspect-square bg-muted animate-pulse rounded" />
        ))}
      </div>
    )
  }
  if (issues.length === 0) {
    return <EmptyFeed />
  }
  return (
    <div className="mx-auto max-w-5xl p-2 grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-2">
      {issues.map(issue => (
        <button
          key={issue.id}
          onClick={() => onOpenPost(issue.issueId)}
          className="relative aspect-square overflow-hidden rounded-md group bg-muted"
        >
          <img
            src={issue.photoUrl}
            alt={issue.description || issue.issueId}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${issue.type}.svg`
            }}
          />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-zinc-950/75 text-white text-[11px] font-medium px-2 py-0.5 rounded-md">
            <span>{ISSUE_TYPE_META[issue.type].label}</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2 text-white">
            <div className="text-xs font-semibold flex items-center gap-1">
              <Heart className="h-3 w-3 fill-white" />
              {issue.likesCount || 0}
              <MessageCircle className="h-3 w-3 ml-1 fill-white" />
              {issue.commentsCount || 0}
            </div>
            <div className="text-[10px] truncate">{issue.address || issue.ward}</div>
          </div>
        </button>
      ))}
    </div>
  )
}

function ProfilePanel({
  handle, avatar, myPosts, loading, onUpdateHandle, onUpdateAvatar, onOpenPost, onCreate, onSwitchToFeed,
}: {
  handle: string
  avatar: string
  myPosts: Issue[]
  loading: boolean
  onUpdateHandle: (h: string) => void
  onUpdateAvatar: (a: string) => void
  onOpenPost: (id: string) => void
  onCreate: () => void
  onSwitchToFeed: () => void
}) {
  const [editingProfile, setEditingProfile] = useState(false)
  const [draftHandle, setDraftHandle] = useState(handle)
  const totalLikes = myPosts.reduce((sum, p) => sum + (p.likesCount || 0), 0)
  const totalComments = myPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0)
  const resolvedCount = myPosts.filter(p => p.status === 'resolved').length
  const realCount = myPosts.filter(p => p.aiResult === 'real').length
  const totalPoints = (myPosts.length * 50) + (realCount * 25) + (resolvedCount * 100) + (totalComments * 15)

  const saveProfile = () => {
    onUpdateHandle(draftHandle)
    setEditingProfile(false)
    toast.success('Profile updated!')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 font-sans">
      {/* Profile Header Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <div className={cn(
            'h-20 w-20 rounded-full flex items-center justify-center text-3xl shrink-0 border border-zinc-200',
            getAvatarColor(handle)
          )}>
            {avatar || '🦊'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap mb-1.5">
              {editingProfile ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={draftHandle}
                    onChange={(e) => setDraftHandle(e.target.value)}
                    className="h-8 w-44 text-sm font-semibold"
                    placeholder="citizen_handle"
                  />
                  <Button size="sm" onClick={saveProfile} className="h-8 px-2.5 bg-[#0F766E] hover:bg-[#115E59] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-zinc-900 break-all">@{handle}</h2>
                  <button
                    onClick={() => { setDraftHandle(handle); setEditingProfile(true) }}
                    className="p-1 text-zinc-400 hover:text-zinc-900 rounded"
                    title="Edit handle & avatar"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <span className="bg-zinc-100 text-zinc-800 border border-zinc-200 font-semibold text-xs px-2.5 py-0.5 rounded-full">
                {totalPoints} pts
              </span>
              <Button size="sm" onClick={onCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs rounded-lg sm:ml-auto">
                <PlusSquare className="h-4 w-4 mr-1" /> New report
              </Button>
            </div>

            {editingProfile && (
              <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start my-3 p-2.5 bg-[#F8F7F4] rounded-lg border border-zinc-200">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onUpdateAvatar(emoji)}
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-lg transition-transform hover:scale-110',
                      avatar === emoji ? 'bg-[#E6F4F1] ring-2 ring-[#0F766E]' : 'bg-white'
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <p className="text-xs text-zinc-500 mb-4">
              Ward 12 · Community member
            </p>

            {/* Stat Pills Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-[#F8F7F4] border border-zinc-200 p-2.5 rounded-lg">
                <div className="font-bold text-base text-zinc-900">{myPosts.length}</div>
                <div className="text-[11px] text-zinc-500">Reports</div>
              </div>
              <div className="bg-[#F8F7F4] border border-zinc-200 p-2.5 rounded-lg">
                <div className="font-bold text-base text-emerald-700">{resolvedCount}</div>
                <div className="text-[11px] text-zinc-500">Resolved</div>
              </div>
              <div className="bg-[#F8F7F4] border border-zinc-200 p-2.5 rounded-lg">
                <div className="font-bold text-base text-zinc-900">{totalLikes}</div>
                <div className="text-[11px] text-zinc-500">Likes</div>
              </div>
              <div className="bg-[#F8F7F4] border border-zinc-200 p-2.5 rounded-lg">
                <div className="font-bold text-base text-[#0F766E]">
                  {myPosts.length > 0 ? Math.round((realCount / myPosts.length) * 100) : 100}%
                </div>
                <div className="text-[11px] text-zinc-500">Verified</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* My Posts Grid */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5">
        <h3 className="text-sm font-semibold text-zinc-900 mb-4 flex items-center justify-between">
          <span>Your reports ({myPosts.length})</span>
          <span className="text-xs font-normal text-zinc-500">Select a report to view updates</span>
        </h3>

        {loading ? (
          <div className="grid grid-cols-3 gap-1 sm:gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : myPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-zinc-500 mb-4">You haven&apos;t submitted any reports yet.</p>
            <div className="flex justify-center gap-2">
              <Button onClick={onCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white">Report an issue</Button>
              <Button variant="outline" onClick={onSwitchToFeed}>Browse feed</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 sm:gap-2">
            {myPosts.map(p => (
              <button
                key={p.id}
                onClick={() => onOpenPost(p.issueId)}
                className="relative aspect-square overflow-hidden rounded-md group bg-zinc-100"
              >
                <img
                  src={p.photoUrl}
                  alt={p.description || p.issueId}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${p.type}.svg`
                  }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold flex items-center gap-3">
                    <span className="flex items-center gap-1"><Heart className="h-3 w-3 fill-white" /> {p.likesCount || 0}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3 fill-white" /> {p.commentsCount || 0}</span>
                  </div>
                </div>
                <div className="absolute top-1.5 left-1.5 bg-zinc-950/75 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                  {ISSUE_TYPE_META[p.type].label}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Bottom Tab (mobile) ───────────────────────────────────────────
function BottomTab({
  active, onClick, icon, label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center gap-0.5 transition-colors',
        active ? 'text-primary' : 'text-muted-foreground'
      )}
    >
      {icon}
      <span className="text-[10px]">{label}</span>
    </button>
  )
}

// ─── Skeleton ──────────────────────────────────────────────────────
function PostSkeleton() {
  return (
    <div className="bg-card border-0 sm:border sm:rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-32 bg-muted animate-pulse rounded" />
          <div className="h-2.5 w-40 bg-muted animate-pulse rounded" />
        </div>
      </div>
      <div className="aspect-square bg-muted animate-pulse" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-24 bg-muted animate-pulse rounded" />
        <div className="h-2.5 w-full bg-muted animate-pulse rounded" />
        <div className="h-2.5 w-3/4 bg-muted animate-pulse rounded" />
      </div>
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────────
function EmptyFeed({ onCreate, onClearFilters }: { onCreate?: () => void; onClearFilters?: () => void }) {
  return (
    <div className="text-center py-14 px-4 bg-white rounded-xl border border-zinc-200 mx-4 sm:mx-0">
      <h3 className="font-semibold text-base text-zinc-900 mb-1">No reports match this view</h3>
      <p className="text-sm text-zinc-500 mb-5">
        Try clearing your filters or submit a new street issue.
      </p>
      <div className="flex justify-center gap-2 flex-wrap">
        {onClearFilters && (
          <Button variant="outline" onClick={onClearFilters} className="rounded-lg">
            Clear filters
          </Button>
        )}
        {onCreate && (
          <Button onClick={onCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white rounded-lg">
            <Plus className="h-4 w-4 mr-1.5" /> Report an issue
          </Button>
        )}
      </div>
    </div>
  )
}
