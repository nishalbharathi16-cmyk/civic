'use client'

import { useEffect, useRef } from 'react'
import type LType from 'leaflet'
import type { Issue } from '@/lib/types'
import { ISSUE_TYPE_META, STATUS_META, AI_RESULT_META } from '@/lib/types'

interface IssuesMapProps {
  issues: Issue[]
  onSelect: (issue: Issue) => void
}

const TYPE_CODE: Record<string, string> = {
  pothole: 'P',
  garbage: 'G',
  light: 'L',
  water: 'W',
  other: 'O',
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function IssuesMap({ issues, onSelect }: IssuesMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletInstanceRef = useRef<LType.Map | null>(null)
  const onSelectRef = useRef(onSelect)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (!mapRef.current) return
    let cancelled = false

    import('leaflet').then((L) => {
      if (cancelled || !mapRef.current) return

      if (leafletInstanceRef.current) {
        leafletInstanceRef.current.remove()
        leafletInstanceRef.current = null
      }

      const defaultCenter: [number, number] = [13.0827, 80.2707]
      const map = L.map(mapRef.current, {
        center: defaultCenter,
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      })

      leafletInstanceRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map)

      const markersGroup = L.featureGroup()
      let markerCount = 0

      issues.forEach((issue) => {
        if (!Number.isFinite(issue.lat) || !Number.isFinite(issue.lng)) return
        markerCount += 1

        const statusMeta = STATUS_META[issue.status] || STATUS_META.pending
        const typeMeta = ISSUE_TYPE_META[issue.type] || ISSUE_TYPE_META.other
        const aiMeta = AI_RESULT_META[issue.aiResult] || AI_RESULT_META.real
        const code = TYPE_CODE[issue.type] || 'O'

        const pinHtml = `
          <div style="
            position: relative;
            width: 34px;
            height: 34px;
            background-color: ${statusMeta.color};
            border: 3px solid #ffffff;
            border-radius: 9999px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 10px rgba(0,0,0,0.3);
            color: #ffffff;
            font-weight: 700;
            font-size: 13px;
            font-family: ui-sans-serif, system-ui, sans-serif;
            cursor: pointer;
          ">
            <span>${code}</span>
          </div>
        `

        const customIcon = L.divIcon({
          html: pinHtml,
          className: 'custom-leaflet-pin',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -18],
        })

        const safeId = escapeHtml(issue.issueId)
        const safeLocation = escapeHtml(issue.address || issue.ward)
        const safeWard = escapeHtml(issue.ward)
        const safePhoto = escapeHtml(issue.photoUrl)

        const popupContent = document.createElement('div')
        popupContent.className = 'p-1 max-w-[240px] font-sans'
        popupContent.innerHTML = `
          <div style="border-radius: 6px; overflow: hidden; margin-bottom: 8px; height: 110px; background: #f4f4f5;">
            <img src="${safePhoto}" alt="${safeId}" style="width: 100%; height: 110px; object-fit: cover;" onerror="this.src='/uploads/placeholder-${escapeHtml(issue.type)}.svg'" />
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px;">
            <span style="font-family: ui-monospace, monospace; font-weight: 600; font-size: 12px; color: #18181b;">${safeId}</span>
            <span style="background-color: ${statusMeta.bg}; color: ${statusMeta.color}; font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 9999px;">
              ${escapeHtml(statusMeta.label)}
            </span>
          </div>
          <div style="font-size: 12px; font-weight: 600; color: #18181b; margin-bottom: 2px;">
            ${escapeHtml(typeMeta.label)}
          </div>
          <div style="font-size: 11px; color: #52525b; margin-bottom: 4px; line-height: 1.35;">
            ${safeLocation} · ${safeWard}
          </div>
          <div style="font-size: 10px; color: #52525b; font-family: ui-monospace, monospace; margin-bottom: 6px;">
            ${issue.lat.toFixed(5)}, ${issue.lng.toFixed(5)}
          </div>
          <div style="font-size: 11px; color: ${aiMeta.color}; background: ${aiMeta.bg}; padding: 4px 7px; border-radius: 5px; margin-bottom: 8px; font-weight: 500;">
            ${escapeHtml(aiMeta.label)} (${Math.round(issue.aiConfidence * 100)}%)
          </div>
          <button id="view-btn-${escapeHtml(issue.id)}" style="
            width: 100%;
            background-color: #0F766E;
            color: #ffffff;
            border: none;
            padding: 7px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
          ">
            Review & update status
          </button>
        `

        const marker = L.marker([issue.lat, issue.lng], { icon: customIcon })
        marker.bindPopup(popupContent)

        marker.on('popupopen', () => {
          const btn = document.getElementById(`view-btn-${issue.id}`)
          if (btn) {
            btn.onclick = () => {
              onSelectRef.current(issue)
            }
          }
        })

        markersGroup.addLayer(marker)
      })

      markersGroup.addTo(map)

      if (markerCount > 0) {
        map.fitBounds(markersGroup.getBounds(), { padding: [40, 40], maxZoom: 15 })
      }

      setTimeout(() => {
        if (!cancelled) map.invalidateSize()
      }, 150)
    })

    return () => {
      cancelled = true
      if (leafletInstanceRef.current) {
        leafletInstanceRef.current.remove()
        leafletInstanceRef.current = null
      }
    }
  }, [issues])

  return (
    <div className="relative w-full rounded-lg overflow-hidden border border-zinc-200 bg-[#EDEBE6]">
      <div ref={mapRef} className="w-full h-[460px] z-0" />
    </div>
  )
}
