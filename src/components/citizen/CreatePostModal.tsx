'use client'

import { useState, useRef } from 'react'
import {
  Camera, Loader2, CheckCircle2, AlertTriangle, XCircle,
  MapPin, ShieldCheck, Sparkles, Type as TypeIcon, X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  type IssueType, type AIResult,
  ISSUE_TYPE_META, AI_RESULT_META,
} from '@/lib/types'
import { cn, compressImageForDetection } from '@/lib/utils'
import {
  reverseGeocodeLocal,
  extractExifGpsFromFile,
  type LocalGeoResult,
} from '@/lib/localGeo'
import { LocationMapPicker } from './LocationMapPicker'

type VerifyState = 'idle' | 'verifying' | 'verified' | 'uncertain' | 'rejected' | 'non_civic'

interface Detection {
  result: AIResult
  confidence: number
  reasoning: string
  isCivic?: boolean
  civicCategory?: IssueType | 'none'
  civicConfidence?: number
  civicReasoning?: string
  suggestedTitle?: string
  authenticity?: AIResult
  authenticityConfidence?: number
  authenticityReasoning?: string
  apiUsed?: string
}

interface CreatePostModalProps {
  open: boolean
  onClose: () => void
  onSubmitted: () => void
  onTrack?: (issueId: string) => void
  deviceId: string
  handle: string
  avatar: string
}

const CHENNAI_CENTER = { lat: 13.0827, lng: 80.2707 }

const ISSUE_TYPES = Object.keys(ISSUE_TYPE_META) as IssueType[]

export function CreatePostModal({
  open, onClose, onSubmitted, onTrack, deviceId, handle, avatar,
}: CreatePostModalProps) {
  const [step, setStep] = useState<'upload' | 'details' | 'submitting' | 'done'>('upload')
  const [createdIssueId, setCreatedIssueId] = useState<string | null>(null)
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null)
  const [issueType, setIssueType] = useState<IssueType | ''>('')
  const [description, setDescription] = useState('')
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [address, setAddress] = useState('')
  const [ward, setWard] = useState('Ward-12')
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null)
  const [geoLoading, setGeoLoading] = useState(false)
  const [locationSource, setLocationSource] = useState<LocalGeoResult['source']>('default')
  const [verifyState, setVerifyState] = useState<VerifyState>('idle')
  const [detection, setDetection] = useState<Detection | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const applyGeo = (geo: LocalGeoResult, acc: number | null = null) => {
    setLat(geo.lat)
    setLng(geo.lng)
    setAddress(geo.address)
    setWard(geo.ward)
    setLocationSource(geo.source)
    setAccuracyMeters(acc)
  }

  const reset = () => {
    setStep('upload')
    setCreatedIssueId(null)
    setPhotoDataUrl(null)
    setIssueType('')
    setDescription('')
    setLat(null)
    setLng(null)
    setAddress('')
    setWard('Ward-12')
    setAccuracyMeters(null)
    setLocationSource('default')
    setVerifyState('idle')
    setDetection(null)
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const detectLocation = () => {
    setGeoLoading(true)
    if (!navigator.geolocation) {
      applyGeo(reverseGeocodeLocal(CHENNAI_CENTER.lat, CHENNAI_CENTER.lng, 'default'))
      setGeoLoading(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const resolved = reverseGeocodeLocal(pos.coords.latitude, pos.coords.longitude, 'gps')
        applyGeo(resolved, pos.coords.accuracy ?? null)
        setGeoLoading(false)
      },
      () => {
        if (lat === null || lng === null) {
          applyGeo(reverseGeocodeLocal(CHENNAI_CENTER.lat, CHENNAI_CENTER.lng, 'default'))
        }
        toast.info('Browser GPS unavailable — search your city/area or adjust the pin on the map.')
        setGeoLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  // Kick off location detection on first detail step
  const goToDetails = () => {
    setStep('details')
    if (lat === null) detectLocation()
  }

  const loadSamplePhoto = async (sampleUrl: string) => {
    try {
      const res = await fetch(sampleUrl)
      const blob = await res.blob()
      const file = new File([blob], sampleUrl.split('/').pop() || 'sample.jpg', { type: 'image/jpeg' })
      await onFileSelected(file)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load sample photo')
    }
  }

  const onFileSelected = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Image must be under 8MB.')
      return
    }

    // Check local JPEG EXIF GPS tags immediately without any API call
    extractExifGpsFromFile(file).then((exifCoords) => {
      if (exifCoords) {
        applyGeo(reverseGeocodeLocal(exifCoords.lat, exifCoords.lng, 'exif'))
      }
    })

    const reader = new FileReader()
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string
      setPhotoDataUrl(dataUrl)
      setVerifyState('verifying')
      setDetection(null)
      try {
        const detectDataUrl = await compressImageForDetection(dataUrl)
        const resp = await fetch('/api/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageDataUrl: detectDataUrl }),
        })
        const data = await resp.json()
        if (!resp.ok || !data.success) throw new Error(data.error || 'Detection failed')
        const detInfo: Detection = {
          result: data.result,
          confidence: data.confidence,
          reasoning: data.reasoning || '',
          isCivic: data.isCivic,
          civicCategory: data.civicCategory,
          civicConfidence: data.civicConfidence,
          civicReasoning: data.civicReasoning,
          suggestedTitle: data.suggestedTitle,
          authenticity: data.authenticity || data.result,
          authenticityConfidence: data.authenticityConfidence || data.confidence,
          authenticityReasoning: data.authenticityReasoning || data.reasoning,
          apiUsed: data.apiUsed,
        }
        setDetection(detInfo)

        if (data.authenticity === 'ai_generated' || data.result === 'ai_generated') {
          setVerifyState('rejected')
          toast.error('AI-generated image detected. Please upload an authentic photo.')
        } else if (data.isCivic === false || data.civicCategory === 'none') {
          setVerifyState('non_civic')
          toast.error('Non-civic image detected. Posting blocked — only civic issues are allowed.')
        } else if (data.authenticity === 'uncertain' || data.result === 'uncertain') {
          setVerifyState('uncertain')
          toast.warning('Photo flagged for manual review by municipal officers.')
        } else {
          setVerifyState('verified')
          toast.success('Photo verified — looks like a real civic issue.')
          if (data.civicCategory && data.civicCategory !== 'none') {
            setIssueType(data.civicCategory as IssueType)
          }
          if (data.suggestedTitle && !description) {
            setDescription(data.suggestedTitle)
          }
        }
      } catch (err) {
        console.error(err)
        toast.warning('AI detection server error — photo flagged for officer review.')
        setDetection({
          result: 'uncertain',
          confidence: 0.60,
          reasoning: 'AI verification offline fallback — flagged for manual officer review.',
        })
        setVerifyState('uncertain')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async () => {
    if (!photoDataUrl || !detection || !issueType || lat === null) return
    if (verifyState === 'rejected') {
      toast.error('Cannot post: AI-generated image detected.')
      return
    }
    if (verifyState === 'non_civic') {
      toast.error('Cannot post: Non-civic image detected.')
      return
    }
    setStep('submitting')
    try {
      const uploadResp = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl: photoDataUrl }),
      })
      const uploadData = await uploadResp.json()
      if (!uploadResp.ok || !uploadData.success) throw new Error('Upload failed')
      const photoUrl = uploadData.url as string

      const createResp = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: issueType,
          photoUrl,
          description,
          lat, lng, address,
          ward,
          aiResult: detection.result,
          aiConfidence: detection.confidence,
          aiApiUsed: detection.apiUsed || 'siglip+smogy-onnx-local',
          isCivic: detection.isCivic,
          civicReasoning: detection.civicReasoning,
          authorName: handle,
          authorAvatar: avatar,
        }),
      })
      const createData = await createResp.json()
      if (!createResp.ok || !createData.success) throw new Error(createData.error || 'Failed to create post')

      toast.success('Report submitted — thank you for helping your neighborhood.')
      setCreatedIssueId(createData.issue?.issueId || null)
      setStep('done')
      onSubmitted()
    } catch (err) {
      console.error(err)
      toast.error(err instanceof Error ? err.message : 'Submission failed')
      setStep('details')
    }
  }

  const canGoToDetails = photoDataUrl && verifyState !== 'verifying' && verifyState !== 'rejected' && verifyState !== 'non_civic'
  const canSubmit = photoDataUrl && detection && issueType && lat !== null && verifyState !== 'rejected' && verifyState !== 'non_civic' && verifyState !== 'verifying'

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden max-h-[95vh] flex flex-col">
        {/* Header */}
        <DialogHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between space-y-0">
          {step === 'done' ? (
            <span className="w-12" />
          ) : (
            <button
              onClick={() => step === 'details' ? setStep('upload') : handleClose()}
              className="text-sm font-medium hover:opacity-70"
            >
              {step === 'details' ? '← Back' : 'Cancel'}
            </button>
          )}
          <DialogTitle className="text-base font-semibold">
            {step === 'done' ? 'Report received' : 'Report an issue'}
          </DialogTitle>
          {step === 'done' ? (
            <button onClick={handleClose} className="text-sm font-medium text-primary hover:opacity-70">
              Done
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canSubmit || step === 'submitting'}
              className={cn(
                'text-sm font-semibold',
                canSubmit && step !== 'submitting' ? 'text-primary hover:opacity-70' : 'text-muted-foreground/50'
              )}
            >
              {step === 'submitting' ? 'Sending…' : 'Submit'}
            </button>
          )}
        </DialogHeader>

        <div className="overflow-y-auto flex-1">
          {/* STEP 1: Upload + AI verify */}
          {step === 'upload' && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) onFileSelected(f)
                }}
              />

              {!photoDataUrl ? (
                <div className="space-y-4 p-4">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center gap-3 hover:bg-primary/5 transition-colors bg-muted/20"
                  >
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                      <Camera className="h-7 w-7 text-primary" />
                    </div>
                    <div className="text-center px-4">
                      <div className="font-semibold text-base text-zinc-900">Upload a street issue photo</div>
                      <div className="text-xs text-zinc-500 mt-1">
                        Photos are checked automatically for civic relevance and authenticity
                      </div>
                    </div>
                  </button>

                  <div className="pt-2 text-center">
                    <div className="text-xs font-medium text-zinc-500 mb-2">Or test with sample images</div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[
                        { label: 'Road pothole', url: '/uploads/pothole.jpg', isTestAi: false },
                        { label: 'Garbage pile', url: '/uploads/garbage.jpg', isTestAi: false },
                        { label: 'Synthetic pothole (test)', url: '/uploads/ai-pothole.jpg', isTestAi: true },
                      ].map((sample) => (
                        <Button
                          key={sample.label}
                          type="button"
                          variant="outline"
                          size="sm"
                          className={cn(
                            'text-xs bg-white border-zinc-200',
                            sample.isTestAi ? 'border-red-300 hover:bg-red-50 text-red-700' : 'hover:bg-zinc-100 text-zinc-700'
                          )}
                          onClick={() => loadSamplePhoto(sample.url)}
                        >
                          {sample.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative bg-black">
                    <img src={photoDataUrl} alt="Selected" className="w-full max-h-[60vh] object-contain" />
                    {verifyState !== 'idle' && (
                      <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                        <VerificationBanner state={verifyState} detection={detection} />
                      </div>
                    )}
                    <button
                      onClick={() => { setPhotoDataUrl(null); setVerifyState('idle'); setDetection(null) }}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-black/80"
                      aria-label="Remove photo"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                      <span>
                        Every photo is checked automatically to confirm it shows a real street or neighborhood issue and isn&apos;t AI-generated. Non-civic or fake uploads aren&apos;t accepted.
                      </span>
                    </div>

                    {verifyState === 'rejected' ? (
                      <div className="space-y-2">
                        <Button disabled className="w-full bg-red-600 text-white opacity-90 cursor-not-allowed" size="lg">
                          We couldn&apos;t accept this photo (AI-generated image)
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => { setPhotoDataUrl(null); setVerifyState('idle'); setDetection(null) }}
                          className="w-full"
                        >
                          Upload a real camera photo
                        </Button>
                      </div>
                    ) : verifyState === 'non_civic' ? (
                      <div className="space-y-2">
                        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                          <div className="font-semibold">This doesn&apos;t look like a street or civic issue</div>
                          <div className="mt-0.5 text-amber-800">
                            {detection?.civicReasoning || 'Please upload a photo of a pothole, uncollected garbage, broken streetlight, water leak, or public hazard.'}
                          </div>
                        </div>
                        <Button disabled className="w-full bg-amber-600 text-white opacity-90 cursor-not-allowed" size="lg">
                          Not a civic issue — choose another photo
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => { setPhotoDataUrl(null); setVerifyState('idle'); setDetection(null) }}
                          className="w-full"
                        >
                          Choose a civic issue photo
                        </Button>
                      </div>
                    ) : verifyState === 'verifying' ? (
                      <Button disabled className="w-full" size="lg">
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Checking photo…
                      </Button>
                    ) : (
                      <Button
                        onClick={goToDetails}
                        disabled={!canGoToDetails}
                        className="w-full"
                        size="lg"
                      >
                        Continue to details →
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 2: Details */}
          {step === 'details' && photoDataUrl && (
            <div className="p-4 space-y-4">
              {/* Photo preview small */}
              <div className="flex gap-3 items-center">
                <img src={photoDataUrl} alt="Preview" className="h-16 w-16 rounded-md object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{handle}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <span className="text-base leading-none">{avatar}</span>
                    Your account
                  </div>
                </div>
              </div>

              {/* AI badge summary */}
              {detection && (
                <div className={cn(
                  'flex items-center gap-2 p-2 rounded-md text-xs font-medium',
                  verifyState === 'verified' && 'bg-emerald-50 text-emerald-700',
                  verifyState === 'uncertain' && 'bg-amber-50 text-amber-700',
                  verifyState === 'rejected' && 'bg-red-50 text-red-700',
                )}>
                  {verifyState === 'verified' && <CheckCircle2 className="h-4 w-4" />}
                  {verifyState === 'uncertain' && <AlertTriangle className="h-4 w-4" />}
                  {verifyState === 'rejected' && <XCircle className="h-4 w-4" />}
                  <span className="flex-1">
                    {AI_RESULT_META[detection.result].label} · {Math.round(detection.confidence * 100)}% confidence
                  </span>
                </div>
              )}

              {/* Caption */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what needs attention, e.g. Deep pothole near the bus stop causing traffic slowdown."
                  rows={3}
                  maxLength={500}
                  className="resize-none"
                />
                <div className="text-right text-xs text-muted-foreground mt-1">{description.length}/500</div>
              </div>

              {/* Issue type */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {ISSUE_TYPES.map((t) => {
                    const meta = ISSUE_TYPE_META[t]
                    const active = issueType === t
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setIssueType(t)}
                        className={cn(
                          'flex items-center justify-center py-2 px-1.5 rounded-md border text-xs font-medium transition-colors',
                          active
                            ? 'border-[#0F766E] bg-[#E6F4F1] text-[#115E59]'
                            : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        )}
                      >
                        <span className="truncate">{meta.label.split(' ')[0]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Location & Interactive Map */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Location
                  </label>
                  {locationSource === 'exif' && (
                    <span className="text-[11px] font-medium text-[#0F766E]">
                      Detected from photo GPS
                    </span>
                  )}
                  {locationSource === 'gps' && (
                    <span className="text-[11px] font-medium text-[#0F766E]">
                      Detected from device GPS
                    </span>
                  )}
                </div>

                {lat !== null && lng !== null ? (
                  <LocationMapPicker
                    lat={lat}
                    lng={lng}
                    address={address}
                    ward={ward}
                    accuracyMeters={accuracyMeters}
                    interactive
                    heightClass="h-44"
                    onLocationChange={(geo) => applyGeo(geo, null)}
                    onDetectGps={detectLocation}
                    geoLoading={geoLoading}
                  />
                ) : (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-[#F8F7F4] border border-zinc-200 text-xs text-zinc-600">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F766E]" />
                    <span>Detecting your location…</span>
                  </div>
                )}
              </div>

              <div className="text-xs text-muted-foreground flex items-center gap-1.5 pt-2">
                <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                Your report will appear in the neighborhood feed and go to local ward officers.
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="w-full"
                size="lg"
              >
                Submit report
              </Button>
            </div>
          )}

          {/* STEP 3: Submitting */}
          {step === 'submitting' && (
            <div className="py-16 flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <div className="text-sm font-medium">Submitting your report…</div>
              <div className="text-xs text-muted-foreground">Uploading photo & saving location</div>
            </div>
          )}

          {/* STEP 4: Confirmation Receipt */}
          {step === 'done' && (
            <div className="p-6 text-center space-y-5">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-zinc-900">Report submitted</h3>
                <p className="text-sm text-zinc-600">
                  Your report is now visible in the feed and queued for local officers.
                </p>
              </div>

              {createdIssueId && (
                <div className="bg-[#F8F7F4] border border-zinc-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs text-zinc-500">Save this reference ID to track updates</div>
                  <div className="font-mono text-xl font-bold text-[#0F766E]">{createdIssueId}</div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (typeof navigator !== 'undefined' && navigator.clipboard) {
                        navigator.clipboard.writeText(createdIssueId)
                        toast.success(`Copied ${createdIssueId}`)
                      }
                    }}
                    className="text-xs"
                  >
                    Copy ID
                  </Button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {createdIssueId && onTrack && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const id = createdIssueId
                      handleClose()
                      onTrack(id)
                    }}
                    className="flex-1"
                  >
                    Track status
                  </Button>
                )}
                <Button type="button" onClick={handleClose} className="flex-1">
                  Back to feed
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Verification banner shown over photo ──────────────────────────
function VerificationBanner({
  state, detection,
}: {
  state: VerifyState
  detection: Detection | null
}) {
  if (state === 'verifying') {
    return (
      <div className="flex items-center gap-2 text-white text-sm bg-black/75 px-3 py-2 rounded-lg border border-white/20 backdrop-blur-sm">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="font-medium">Checking photo authenticity & civic relevance…</span>
      </div>
    )
  }
  if (!detection) return null

  if (state === 'non_civic') {
    return (
      <div className="flex items-start gap-2 text-amber-200 text-xs bg-amber-950/85 p-2.5 rounded-lg border border-amber-500/50 backdrop-blur-sm">
        <XCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-white text-sm">Non-Civic Image Detected</div>
          <div className="text-amber-200/90 mt-0.5">{detection.civicReasoning || 'Photo does not appear to depict a civic infrastructure issue.'}</div>
        </div>
      </div>
    )
  }

  if (state === 'rejected') {
    return (
      <div className="flex items-start gap-2 text-red-200 text-xs bg-red-950/85 p-2.5 rounded-lg border border-red-500/50 backdrop-blur-sm">
        <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-white text-sm">AI-Generated Image Detected</div>
          <div className="text-red-200/90 mt-0.5">{detection.authenticityReasoning || detection.reasoning}</div>
        </div>
      </div>
    )
  }

  const meta = AI_RESULT_META[detection.result]
  return (
    <div className="flex flex-col gap-1 text-white text-xs bg-black/80 p-2.5 rounded-lg border border-white/20 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-sm flex-wrap">
        {state === 'verified' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        {state === 'uncertain' && <AlertTriangle className="h-4 w-4 text-amber-400" />}
        <span className="font-medium">{meta.label}</span>
        <span className="opacity-80">({Math.round(detection.confidence * 100)}%)</span>
        {detection.isCivic && (
          <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 px-1.5 py-0.5 rounded text-[11px] font-semibold">
            Civic: {detection.civicCategory ? detection.civicCategory.toUpperCase() : 'VERIFIED'}
          </span>
        )}
      </div>
      {(detection.civicReasoning || detection.reasoning) && (
        <span className="text-white/80 line-clamp-2 italic text-[11px] mt-0.5">
          {detection.civicReasoning || detection.reasoning}
        </span>
      )}
    </div>
  )
}
