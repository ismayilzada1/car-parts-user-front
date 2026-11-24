import { apiGet, apiPost, assetUrl } from './client'
import { cachedValues, seed, type QueryDef } from './cache'
import type { ApiBranch, ApiPage, ApiProduct } from './types'
import type { Product } from '../data/types'
import { fold } from '../utils'

const MIN = 60_000
/** Rarely-changing reference data vs. product data that can change (price/stock). */
const TTL_STATIC = 10 * MIN
const TTL_PRODUCTS = MIN
/** Detail data is seeded from catalog lists, so it may be reused for a bit longer than a list page. */
const TTL_DETAIL = 5 * MIN

const partKey = (slug: string) => `part:${slug}`

export const slugify = (s: string) => fold(s).replace(/[()]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const ID_AT_END = /(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
/** URL slug is "<readable-name>-<id>"; the id is what the API is queried with. */
export const idFromSlug = (slug: string) => slug.match(ID_AT_END)?.[1] ?? null

export function toProduct(a: ApiProduct): Product {
  const firstFitment = a.fitments?.[0]
  const brandName = a.primary_model?.make?.name ?? firstFitment?.model?.make?.name ?? ''
  const model = a.primary_model?.name ?? firstFitment?.model?.name ?? ''
  const categoryName = a.category?.name ?? ''
  const primaryImage = a.images?.find(img => img.is_primary) ?? a.images?.[0]

  const fitmentLabels = (a.fitments ?? [])
    .map(f => {
      const mName = [f.model?.make?.name, f.model?.name].filter(Boolean).join(' ')
      const years = f.year_from && f.year_to
        ? (f.year_from === f.year_to ? `${f.year_from}` : `${f.year_from}–${f.year_to}`)
        : ''
      return [mName, years ? `(${years})` : '', f.engine_notes ?? ''].filter(Boolean).join(' ')
    })
    .filter(Boolean)

  return {
    id: String(a.id),
    slug: `${slugify(a.slug || a.name)}-${a.id}`,
    code: a.sku,

    brand: slugify(brandName),
    brandName,
    model,
    oemNumber: a.oem_number ?? undefined,

    category: slugify(categoryName),
    categoryName,
    partBrand: a.brand ?? undefined,
    condition: a.condition || undefined,

    name: { az: a.name },
    description: { az: a.description ?? '' },

    price: Number(a.retail_price),
    compat: fitmentLabels.length ? [...new Set(fitmentLabels)] : (model ? [`${brandName} ${model}`.trim()] : []),

    in_stock: a.in_stock === true,

    image: assetUrl(primaryImage?.url),
  }
}

export interface Option { slug: string; name: string }
export interface MakeOption extends Option { models: Option[] }
export interface Filters {
  carBrands: MakeOption[]
  categories: Option[]
  years: { min: number; max: number }
  conditions: string[]
}

const DEFAULT_CONDITIONS = ['NEW', 'OEM_GENUINE', 'AFTERMARKET', 'USED', 'REFURBISHED']

/** Car brands (with their models), categories, year bounds and conditions in the catalog. */
export const filtersQuery: QueryDef<Filters> = {
  key: 'filters',
  ttl: TTL_STATIC,
  fetch: async signal => {
    const r = await apiGet<{
      makes?: { name: string; slug: string; models?: { name: string; slug: string }[] }[]
      categories?: { name: string; slug: string }[]
      years?: { min?: number; max?: number }
      conditions?: string[]
    }>('/catalog/filters', undefined, signal)
    const currentYear = new Date().getFullYear()
    return {
      carBrands: (r.makes ?? []).map(m => ({
        name: m.name,
        slug: m.slug,
        models: (m.models ?? []).map(mod => ({ name: mod.name, slug: mod.slug })),
      })),
      categories: (r.categories ?? []).map(c => ({ name: c.name, slug: c.slug })),
      years: {
        min: r.years?.min ?? 1990,
        max: Math.max(r.years?.min ?? 1990, r.years?.max ?? currentYear),
      },
      conditions: r.conditions?.length ? r.conditions : DEFAULT_CONDITIONS,
    }
  },
}


export interface ProductQuery {
  q?: string
  carBrands?: string[]
  categories?: string[]
  carModel?: string
  year?: string
  condition?: string
  minPrice?: string
  maxPrice?: string
  in_stock?: boolean
  limit?: number
  sort?: 'asc' | 'desc' | 'name'
  page?: number
  pageSize?: number
}

export interface ProductResult {
  items: Product[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

const SORT = {
  asc: 'price_asc',
  desc: 'price_desc',
  name: 'name_asc',
} as const

export const productsQuery = (p: ProductQuery): QueryDef<ProductResult> => {
  const page = Math.max(1, p.page ?? 1)
  const pageSize = Math.max(1, p.pageSize ?? p.limit ?? 5)

  return {
    key: `parts:${JSON.stringify([
      p.q,
      p.carBrands,
      p.categories,
      p.carModel,
      p.year,
      p.condition,
      p.minPrice,
      p.maxPrice,
      p.in_stock,
      p.sort,
      page,
      pageSize,
    ])}`,
    ttl: TTL_PRODUCTS,

    fetch: async signal => {
      const r = await apiGet<ApiPage<ApiProduct>>('/catalog/parts', {
        q: p.q,
        make: p.carBrands?.[0],
        category: p.categories?.[0],
        model: p.carModel,
        year: p.year,
        condition: p.condition,
        minPrice: p.minPrice,
        maxPrice: p.maxPrice,
        in_stock: p.in_stock ? 'true' : undefined,
        sort: p.sort && SORT[p.sort],
        page,
        pageSize,
      }, signal)

      const { total, page: currentPage, pageSize: responsePageSize } = r.meta

      const items = r.data.map(toProduct)
      // The list already carries full product data: store each item so opening its page needs no request.
      items.forEach(it => seed(partKey(it.slug), it))

      return {
        items,
        total,
        page: currentPage,
        pageSize: responsePageSize,
        totalPages: r.meta.total_pages ??
          Math.max(1, Math.ceil(total / responsePageSize)),
      }
    },
  }
}

/**
 * "Related" products taken from items already loaded by catalog lists (no request):
 * same car brand first, then same category, then anything else.
 */
export function relatedFromCache(p: Product, count: number): Product[] {
  const others = cachedValues<Product | null>('part:').filter((x): x is Product => !!x && x.id !== p.id)
  const rank = (x: Product) => (x.brand === p.brand ? 0 : x.category === p.category ? 1 : 2)
  return others.sort((a, b) => rank(a) - rank(b)).slice(0, count)
}

/** Resolves to `null` when the product does not exist (404 or malformed slug). */
export const productQuery = (slug: string): QueryDef<Product | null> => ({
  key: partKey(slug),
  ttl: TTL_DETAIL,
  fetch: async signal => {
    const id = idFromSlug(slug)
    if (!id) return null
    try { return toProduct(await apiGet<ApiProduct>(`/catalog/parts/${encodeURIComponent(id)}`, undefined, signal)) }
    catch (e) { if ((e as { status?: number }).status === 404) return null; throw e }
  },
})

export const branchesQuery: QueryDef<ApiBranch[]> = {
  key: 'branches',
  ttl: TTL_STATIC,
  fetch: async signal => (await apiGet<{ data: ApiBranch[] }>('/branches', undefined, signal)).data.filter(b => b.status === 'ACTIVE'),
}

export interface PartInquiryResponse {
  part_id: string
  branch_id: string | null
  branch_phone_number: string | null
  whatsapp_number: string
  message: string
  whatsapp_url: string
}

/** Records a part inquiry on the backend and opens the returned WhatsApp URL. */
export async function openPartInquiry(partId: string, partSlug: string, fallbackUrl: string): Promise<void> {
  const win = window.open('', '_blank')
  if (win) win.opener = null
  try {
    const res = await apiPost<PartInquiryResponse>(`/catalog/parts/${encodeURIComponent(partId)}/inquiries`, {
      part_url: `/ehtiyat-hisseleri/${partSlug}`,
    })
    if (win) {
      if (!win.closed) win.location.href = res.whatsapp_url
    } else {
      window.location.href = res.whatsapp_url
    }
  } catch {
    if (win) {
      if (!win.closed) {
        if (fallbackUrl !== '#') win.location.href = fallbackUrl
        else win.close()
      }
    } else if (fallbackUrl !== '#') {
      window.location.href = fallbackUrl
    }
  }
}
