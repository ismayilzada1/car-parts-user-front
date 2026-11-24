import { useCallback, useEffect, useState } from 'react'
import type { Product } from '../data/types'

export interface SavedCar {
  brand: string
  brandName: string
  model?: string
  modelName?: string
  year?: string
}

const STORAGE_KEY = 'elxan_saved_car'
const EVENT_NAME = 'elxan:garage-change'

function readSavedCar(): SavedCar | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedCar
    return parsed && typeof parsed.brand === 'string' && parsed.brand ? parsed : null
  } catch {
    return null
  }
}

export function formatSavedCar(car: SavedCar): string {
  return [car.brandName, car.modelName, car.year].filter(Boolean).join(' · ')
}

export function savedCarCatalogUrl(car: SavedCar): string {
  const p = new URLSearchParams()
  if (car.brand) p.set('brand', car.brand)
  if (car.model) p.set('model', car.model)
  if (car.year) p.set('year', car.year)
  const qs = p.toString()
  return `/ehtiyat-hisseleri${qs ? `?${qs}` : ''}`
}

export function doesPartFitSavedCar(p: Product, car: SavedCar | null): boolean {
  if (!car || !p.brand) return false
  if (p.brand !== car.brand) return false
  if (car.modelName && p.model && p.model.toLowerCase() !== car.modelName.toLowerCase()) {
    const inCompat = p.compat.some(c => c.toLowerCase().includes(car.modelName!.toLowerCase()))
    if (!inCompat) return false
  }
  return true
}

export function useGarage() {
  const [car, setCarState] = useState<SavedCar | null>(() => readSavedCar())

  useEffect(() => {
    const sync = () => setCarState(readSavedCar())
    window.addEventListener(EVENT_NAME, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT_NAME, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setCar = useCallback((next: SavedCar | null) => {
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage quota / private mode errors
    }
    setCarState(next)
    window.dispatchEvent(new Event(EVENT_NAME))
  }, [])

  return { car, setCar }
}
