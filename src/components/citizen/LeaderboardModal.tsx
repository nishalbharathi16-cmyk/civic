'use client'

import { useEffect, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Trophy, Award, Sparkles, Building2, ShieldCheck, Star, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CitizenRank {
  rank: number
  name: string
  avatar: string
  ward: string
  posts: number
  resolved: number
  points: number
  badge: string
}

interface WardRank {
  rank: number
  ward: string
  points: number
  issuesCount: number
  resolvedCount: number
}

interface LeaderboardModalProps {
  open: boolean
  onClose: () => void
}

export function LeaderboardModal({ open, onClose }: LeaderboardModalProps) {
  const [activeTab, setActiveTab] = useState<'citizens' | 'wards'>('citizens')
  const [citizens, setCitizens] = useState<CitizenRank[]>([])
  const [wards, setWards] = useState<WardRank[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/leaderboard')
      const data = await res.json()
      if (res.ok && data.success) {
        setCitizens(data.topCitizens || [])
        setWards(data.topWards || [])
      }
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchLeaderboard()
    }
  }, [open])

  const topThree = citizens.slice(0, 3)
  const remainingCitizens = citizens.slice(3)

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-xl border-zinc-200 text-zinc-900 font-sans">
        {/* Header */}
        <div className="bg-white border-b border-zinc-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
                <Trophy className="h-4.5 w-4.5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold text-zinc-900">
                  Community contributors
                </DialogTitle>
                <DialogDescription className="text-xs text-zinc-500 mt-0.5">
                  Most active residents and municipal wards
                </DialogDescription>
              </div>
            </div>
            <button
              onClick={fetchLeaderboard}
              disabled={loading}
              className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-500 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            </button>
          </div>

          {/* Segmented Tab Switch */}
          <div className="grid grid-cols-2 p-1 bg-[#F8F7F4] border border-zinc-200 rounded-lg">
            <button
              onClick={() => setActiveTab('citizens')}
              className={cn(
                'py-1.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5',
                activeTab === 'citizens'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              )}
            >
              <Award className="h-3.5 w-3.5" /> Residents
            </button>
            <button
              onClick={() => setActiveTab('wards')}
              className={cn(
                'py-1.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5',
                activeTab === 'wards'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              )}
            >
              <Building2 className="h-3.5 w-3.5" /> Wards
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#F8F7F4] space-y-5">
          {activeTab === 'citizens' ? (
            <>
              {/* Top 3 Summary Cards */}
              {topThree.length >= 3 && (
                <div className="grid grid-cols-3 gap-3">
                  {[topThree[0], topThree[1], topThree[2]].map((c, idx) => (
                    <div
                      key={c.name}
                      className={cn(
                        'bg-white rounded-xl p-4 text-center border flex flex-col items-center',
                        idx === 0 ? 'border-[#0F766E]/40 ring-1 ring-[#0F766E]/15' : 'border-zinc-200'
                      )}
                    >
                      <span className={cn(
                        'text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md mb-2',
                        idx === 0 ? 'bg-[#E6F4F1] text-[#0F766E]' : 'bg-zinc-100 text-zinc-600'
                      )}>
                        #{idx + 1}
                      </span>
                      <span className="text-xl mb-1">{c.avatar}</span>
                      <div className="font-semibold text-xs text-zinc-900 truncate w-full">{c.name}</div>
                      <div className="text-xs text-zinc-500 font-medium mt-0.5">{c.points} pts</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Full Leaderboard Table */}
              <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F8F7F4] border-b border-zinc-200 font-medium text-[11px] uppercase tracking-wider text-zinc-500 flex items-center justify-between">
                  <span>Contributor</span>
                  <span>Points</span>
                </div>

                <div className="divide-y divide-zinc-100">
                  {citizens.map((c) => (
                    <div key={c.name} className="px-4 py-3 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-mono font-medium text-xs text-zinc-400">
                          {c.rank}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-[#F1F0EC] flex items-center justify-center text-base border border-zinc-200">
                          {c.avatar}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-zinc-900 flex items-center gap-1.5">
                            <span>{c.name}</span>
                            <span className="text-[11px] font-normal text-zinc-400">· {c.ward}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {c.posts} reports · {c.resolved} resolved
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-semibold text-xs text-[#0F766E]">
                        {c.points} <span className="font-normal text-zinc-500">pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Wards Leaderboard Table */
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F8F7F4] border-b border-zinc-200 font-medium text-[11px] uppercase tracking-wider text-zinc-500 flex items-center justify-between">
                <span>Ward</span>
                <span>Resolution & points</span>
              </div>

              <div className="divide-y divide-zinc-100">
                {wards.map((w) => (
                  <div key={w.ward} className="px-4 py-3.5 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-center font-mono font-medium text-xs text-zinc-400">
                        {w.rank}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-zinc-900">{w.ward}</div>
                        <div className="text-xs text-zinc-500">
                          {w.issuesCount} reported · {w.resolvedCount} resolved
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-semibold text-sm text-[#0F766E]">{w.points} pts</div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        {Math.round((w.resolvedCount / (w.issuesCount || 1)) * 100)}% resolved
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Point System Breakdown */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 text-xs">
            <div className="font-semibold text-zinc-900 mb-2">Scoring criteria</div>
            <div className="grid grid-cols-2 gap-2 text-zinc-600">
              <div>Report submitted: <span className="font-semibold text-zinc-900">+50 pts</span></div>
              <div>Verified real photo: <span className="font-semibold text-zinc-900">+25 pts</span></div>
              <div>Issue resolved: <span className="font-semibold text-zinc-900">+100 pts</span></div>
              <div>Helpful comment: <span className="font-semibold text-zinc-900">+15 pts</span></div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 bg-white flex justify-end">
          <Button onClick={onClose} className="bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs px-5 rounded-lg">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
