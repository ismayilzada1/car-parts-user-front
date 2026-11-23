import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { ApiBranch } from '../api/types'
import { formatOpeningHoursAz } from '../utils'

interface BranchMapProps {
  branches: ApiBranch[]
  selectedBranchId?: string | null
  onSelectBranch?: (id: string) => void
}

type MapLayerMode = 'satellite' | 'street'

const TILE_LAYERS: Record<MapLayerMode, { url: string; attribution: string }> = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Xan Auto',
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: 'Xan Auto',
  },
}

const createPinIcon = (active = false) =>
  L.divIcon({
    className: 'custom-branch-pin',
    html: `<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;transform:translate(-16px,-32px);">
      <svg xmlns="http://www.w3.org/2000/svg" width="${active ? 32 : 28}" height="${active ? 32 : 28}" viewBox="0 0 24 24" fill="${active ? '#eab308' : '#dc2626'}" stroke="#111827" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
        <circle cx="12" cy="10" r="3" fill="#ffffff"/>
      </svg>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })

const escapeHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export function BranchMap({ branches, selectedBranchId, onSelectBranch }: BranchMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const onSelectRef = useRef(onSelectBranch)
  onSelectRef.current = onSelectBranch

  const [layerMode, setLayerMode] = useState<MapLayerMode>('satellite')

  const mappableBranches = useMemo(
    () =>
      branches.filter(
        b =>
          typeof b.latitude === 'number' &&
          typeof b.longitude === 'number' &&
          Number.isFinite(b.latitude) &&
          Number.isFinite(b.longitude),
      ),
    [branches],
  )

  useEffect(() => {
    if (!containerRef.current || mappableBranches.length === 0) return

    if (!mapRef.current) {
      const first = mappableBranches[0]
      const map = L.map(containerRef.current, {
        center: [first.latitude!, first.longitude!],
        zoom: 13,
        scrollWheelZoom: false,
        attributionControl: false,
      })

      L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map)

      const initialLayer = TILE_LAYERS[layerMode]
      tileLayerRef.current = L.tileLayer(initialLayer.url, {
        attribution: initialLayer.attribution,
        maxZoom: 19,
      }).addTo(map)

      mapRef.current = map
    }

    const map = mapRef.current
    markersRef.current.forEach(m => m.remove())
    markersRef.current.clear()

    const bounds: L.LatLngTuple[] = []

    mappableBranches.forEach(b => {
      const lat = b.latitude!
      const lng = b.longitude!
      bounds.push([lat, lng])

      const isSelected = b.id === selectedBranchId
      const marker = L.marker([lat, lng], {
        icon: createPinIcon(isSelected),
      }).addTo(map)

      const address = [b.address_line, b.city].filter(Boolean).join(', ')
      const hoursText = formatOpeningHoursAz(b.opening_hours)
      const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      marker.bindPopup(
        `<div style="min-width:180px;font-family:Inter,sans-serif;line-height:1.4;">
          <strong style="font-size:14px;color:#111827;">${escapeHtml(b.name)} filialı</strong>
          ${address ? `<div style="font-size:12px;color:#4b5563;margin-top:4px;">${escapeHtml(address)}</div>` : ''}
          ${hoursText ? `<div style="font-size:11px;color:#6b7280;margin-top:4px;">${escapeHtml(hoursText)}</div>` : ''}
          <a href="${googleUrl}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:8px;font-size:12px;font-weight:700;color:#b45309;text-decoration:underline;">Google Maps &rarr;</a>
        </div>`,
      )

      marker.on('click', () => {
        onSelectRef.current?.(b.id)
      })

      markersRef.current.set(b.id, marker)
    })

    if (selectedBranchId && markersRef.current.has(selectedBranchId)) {
      const target = mappableBranches.find(b => b.id === selectedBranchId)
      if (target) {
        map.setView([target.latitude!, target.longitude!], 15, { animate: true })
        markersRef.current.get(selectedBranchId)?.openPopup()
      }
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 15)
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
    }

    const timer = setTimeout(() => map.invalidateSize(), 150)
    return () => clearTimeout(timer)
  }, [mappableBranches, selectedBranchId])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (tileLayerRef.current) {
      tileLayerRef.current.remove()
    }
    const nextLayer = TILE_LAYERS[layerMode]
    tileLayerRef.current = L.tileLayer(nextLayer.url, {
      attribution: nextLayer.attribution,
      maxZoom: 19,
    }).addTo(map)
  }, [layerMode])

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      tileLayerRef.current = null
      markersRef.current.clear()
    }
  }, [])

  if (mappableBranches.length === 0) return null

  return (
    <div className="branch-map-wrap">
      <div className="branch-map-toggle" role="group" aria-label="Map view">
        <button
          type="button"
          className={layerMode === 'satellite' ? 'on' : ''}
          onClick={() => setLayerMode('satellite')}
        >
          Peyk
        </button>
        <button
          type="button"
          className={layerMode === 'street' ? 'on' : ''}
          onClick={() => setLayerMode('street')}
        >
          Xəritə
        </button>
      </div>
      <div ref={containerRef} className="branch-map" />
    </div>
  )
}
