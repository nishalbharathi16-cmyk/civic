'use client'

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  type Issue, ISSUE_TYPE_META, STATUS_META, AI_RESULT_META, formatDate,
} from '@/lib/types'
import { ShieldCheck, MapPin, Calendar, User, FileText, Cpu, ExternalLink, Camera } from 'lucide-react'

interface ImageDetailsModalProps {
  issue: Issue | null
  open: boolean
  onClose: () => void
  onOpenFullPost?: () => void
}

export function ImageDetailsModal({ issue, open, onClose, onOpenFullPost }: ImageDetailsModalProps) {
  if (!issue) return null

  const typeMeta = ISSUE_TYPE_META[issue.type] || ISSUE_TYPE_META.other
  const statusMeta = STATUS_META[issue.status] || STATUS_META.pending
  const aiMeta = AI_RESULT_META[issue.aiResult] || AI_RESULT_META.real

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden rounded-xl border-zinc-200 text-zinc-900 font-sans">
        {/* Header */}
        <div className="bg-white border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
              <Camera className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-zinc-900">
                Report photo & verification
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-500">
                Location metadata and authenticity check
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Image Preview Box */}
        <div className="bg-zinc-950 relative max-h-56 overflow-hidden flex items-center justify-center">
          <img
            src={issue.photoUrl}
            alt={issue.issueId}
            className="w-full h-56 object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = `/uploads/placeholder-${issue.type}.svg`
            }}
          />
          <div className="absolute top-2.5 left-2.5 bg-zinc-950/75 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-md">
            {typeMeta.label}
          </div>
          <div
            className="absolute top-2.5 right-2.5 text-[11px] font-medium px-2.5 py-0.5 rounded-md border border-zinc-200/80 shadow-xs inline-flex items-center gap-1.5 bg-white/95"
            style={{ color: statusMeta.color }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusMeta.color }} />
            {statusMeta.label}
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-5 bg-[#F8F7F4] space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Verification Banner */}
          <div
            className="p-3.5 rounded-lg border flex items-start gap-3"
            style={{ backgroundColor: aiMeta.bg, borderColor: aiMeta.color + '35', color: aiMeta.color }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-xs">
                {aiMeta.label} · {Math.round(issue.aiConfidence * 100)}% confidence
              </div>
              <p className="text-xs opacity-90 mt-0.5 leading-relaxed">
                Verified for photo authenticity and civic issue relevance.
              </p>
            </div>
          </div>

          {/* Metadata Table */}
          <div className="bg-white rounded-lg border border-zinc-200 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#0F766E]" /> Reference ID
              </span>
              <span className="font-mono font-semibold text-zinc-900">{issue.issueId}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#0F766E]" /> Reported by
              </span>
              <span className="font-medium text-zinc-900">{issue.authorName}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#0F766E]" /> Location
              </span>
              <span className="font-medium text-zinc-700 max-w-[200px] truncate text-right">
                {issue.address || issue.ward}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#0F766E]" /> Coordinates
              </span>
              <span className="font-mono text-zinc-600">
                {issue.lat.toFixed(4)}, {issue.lng.toFixed(4)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-500 font-medium flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#0F766E]" /> Reported on
              </span>
              <span className="font-medium text-zinc-700">{formatDate(issue.createdAt)}</span>
            </div>
          </div>

          {/* Description */}
          {issue.description && (
            <div className="bg-white rounded-lg border border-zinc-200 p-3.5">
              <div className="text-xs font-semibold text-zinc-900 mb-1">Description</div>
              <p className="text-xs text-zinc-600 leading-relaxed">{issue.description}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-zinc-200 flex items-center justify-between gap-3">
          {onOpenFullPost && (
            <Button
              onClick={() => {
                onClose()
                onOpenFullPost()
              }}
              variant="outline"
              className="border-zinc-200 text-zinc-700 hover:bg-zinc-100 font-medium text-xs rounded-lg"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> View comments
            </Button>
          )}
          <Button
            onClick={onClose}
            className="bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs px-5 rounded-lg ml-auto"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
