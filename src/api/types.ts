export interface ApiProduct {
  id: string
  sku: string
  oem_number?: string
altPartNumbers?: string[]
  name: string
  slug: string
  description: string | null
  brand: string | null
  condition: string
  status: string
  in_stock: boolean
  stocked_branches?: {
    id: string
    name: string
    city: string | null
    address_line: string | null
  }[]
  is_published: boolean
  retail_price: string
  wholesale_price?: string
  cost_price?: string | null
  weight_kg: string | null

  category: {
    id: string
    name: string
    slug: string
  } | null

  primary_model: {
    id: string
    name: string
    slug: string
    make: {
      id: string
      name: string
      slug: string
    } | null
  } | null

  fitments: {
    id: string
    model_id: string
    year_from: number
    year_to: number
    engine_notes: string | null
    model: {
      id: string
      name: string
      slug: string
      make: {
        id: string
        name: string
        slug: string
      } | null
    } | null
  }[]

  images: {
    id: string
    url: string
    is_primary: boolean
    sort_order: number
  }[]
}

export interface ApiPage<T> {
  data: T[]
  meta: {
    total: number
    page: number
    pageSize: number
    total_pages?: number
  }
}
export interface ApiBranch {
  id: string
  code: string
  name: string
  address_line: string
  city: string
  region: string
  phone_number: string
  whatsapp_number: string
  latitude?: number | null
  longitude?: number | null
  status: 'ACTIVE' | 'INACTIVE'
  opening_hours: {
    days: string
    open: string
    close: string
    display: string
    schedule?: {
      day: string
      dayIdx: number
      isOpen: boolean
      open: string
      close: string
    }[]
  } | null
  created_at: string
  updated_at: string
}
