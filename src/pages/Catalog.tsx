import { Fragment, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Car, Filter, Search, X } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import DebouncedInput from '../components/DebouncedInput'
import { AskBanner } from '../components/Sections'
import { ErrorBox, Loading } from '../components/Status'
import { useLang } from '../context/Lang'
import { useQuery } from '../hooks/useQuery'
import { filtersQuery, productsQuery, type Option, type ProductQuery } from '../api/catalog'
import { fold } from '../utils'
import { formatSavedCar, useGarage } from '../hooks/useGarage'

const PER_PAGE = 9

interface Props { brand?: string; category?: string; title?: string; intro?: string }

export default function Catalog({ brand, category, title, intro }: Props) {
  const { t } = useLang()
  const [sp, setSp] = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [catSearch, setCatSearch] = useState('')
  const [resetKey, setResetKey] = useState(0) // remounts the text inputs so "clear" also drops un-committed typing
  const q = sp.get('q') ?? ''
  const cats = category ? [category] : (sp.get('cat')?.split(',').filter(Boolean) ?? [])
  const bs = brand ? [brand] : (sp.get('brand')?.split(',').filter(Boolean) ?? [])
  const model = sp.get('model') ?? ''
  const year = sp.get('year') ?? ''
  const cond = sp.get('cond') ?? ''
  const min = sp.get('min') ?? '', max = sp.get('max') ?? ''
  const sort = sp.get('sort') ?? 'def'
  const stock = sp.get('stock') === '1'
  const rawPage = Number(sp.get('page') ?? 1)
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  // Functional update: always merges into the *current* URL, even from a delayed (debounced) callback.
  const set = (patch: Record<string, string | null>) => setSp(prev => {
    const n = new URLSearchParams(prev)
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)))
    if (!('page' in patch)) n.delete('page')
    return n
  }, { replace: true })
  const toggle = (key: 'cat' | 'brand', list: string[], v: string) => {
    const next = list.includes(v) ? null : v
    set(key === 'brand' ? { [key]: next, model: null } : { [key]: next })
  }
  const clear = () => { setSp({}, { replace: true }); setCatSearch(''); setResetKey(k => k + 1) }

  const filters = useQuery(filtersQuery)
  const fd = filters.data
  const { car: savedCar, setCar: setSavedCar } = useGarage()
  const isSavedCarApplied = !!savedCar && bs[0] === savedCar.brand && (savedCar.model ? model === savedCar.model : true) && (savedCar.year ? year === savedCar.year : true)

  // Text/price inputs are debounced inside <DebouncedInput>, so the URL (and therefore this query) only changes
  // once typing pauses; every other control (checkboxes, sort, pager) applies immediately.
  const apiQuery: ProductQuery | null = fd ? {
    q, carBrands: bs, categories: cats,
    carModel: model || undefined, year: year || undefined, condition: cond || undefined,
    minPrice: min || undefined, maxPrice: max || undefined, in_stock: stock || undefined,
    sort: sort === 'def' ? undefined : (sort as ProductQuery['sort']), page, pageSize: PER_PAGE,
  } : null
  const list = useQuery(apiQuery && productsQuery(apiQuery), { keepPrevious: true })

  const availableModels: Option[] = fd
    ? Array.from(
        new Map(
          fd.carBrands
            .filter(b => bs.includes(b.slug))
            .flatMap(b => b.models)
            .map(m => [m.slug, m]),
        ).values(),
      ).sort((a, b) => a.name.localeCompare(b.name))
    : []

  const slice = list.data?.items ?? []
  const total = list.data?.total ?? 0
  const pages = list.data?.totalPages ?? 1
  const cur = Math.min(page, pages)
  const pageNums = [...new Set([1, 2, cur - 1, cur, cur + 1, pages - 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b)
  const goToPage = (n: number) => {
    set({ page: n <= 1 ? null : String(n) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  useEffect(() => {
    if (list.data && page > pages) set({ page: pages > 1 ? String(pages) : null })
  }, [list.data, page, pages])
  const hasFilters = !!(q || model || year || cond || min || max || stock || (!category && cats.length) || (!brand && bs.length))

  const catQuery = fold(catSearch.trim())
  const filteredCategories = (fd?.categories ?? []).filter(c => !catQuery || fold(c.name).includes(catQuery))

  const yearOptions: number[] = []
  if (fd?.years) {
    for (let y = fd.years.max; y >= fd.years.min; y--) yearOptions.push(y)
  }

  const activeCatName = !category && cats[0] ? (fd?.categories.find(c => c.slug === cats[0])?.name ?? cats[0]) : null
  const activeBrandName = !brand && bs[0] ? (fd?.carBrands.find(b => b.slug === bs[0])?.name ?? bs[0]) : null
  const activeModelName = model ? (availableModels.find(m => m.slug === model)?.name ?? model) : null
  const activeCondName = cond ? t(`cond.${cond}`) : null

  const panel = (
    <div className="filters">
      <div className="filters-head"><b>{t('filters')}</b>{hasFilters && <button className="link" onClick={clear}>{t('clear')}</button>}</div>
      {!brand && savedCar && (
        <div className={`garage-card ${isSavedCarApplied ? 'on' : ''}`}>
          <button
            type="button"
            className="garage-card-main"
            onClick={() =>
              isSavedCarApplied
                ? set({ brand: null, model: null, year: null })
                : set({ brand: savedCar.brand, model: savedCar.model ?? null, year: savedCar.year ?? null })
            }
          >
            <Car size={16} />
            <div className="garage-card-text">
              <small>{t('garage.mycar')}</small>
              <b>{formatSavedCar(savedCar)}</b>
            </div>
          </button>
          <button
            type="button"
            className="garage-pill-clear"
            onClick={() => setSavedCar(null)}
            aria-label={t('clear')}
          >
            <X size={14} />
          </button>
        </div>
      )}
      {!category && (
        <fieldset>
          <legend>{t('category')}</legend>
          <div className="filter-search">
            <Search size={14} />
            <input
              type="text"
              value={catSearch}
              onChange={e => setCatSearch(e.target.value)}
              placeholder={t('category.search')}
              aria-label={t('category.search')}
            />
            {catSearch && (
              <button type="button" className="filter-search-clear" onClick={() => setCatSearch('')} aria-label={t('clear')}>
                <X size={13} />
              </button>
            )}
          </div>
          <div className="filter-list">
            {filteredCategories.length ? (
              filteredCategories.map(c => {
                const checked = cats.includes(c.slug)
                return (
                  <label key={c.slug} className={checked ? 'on' : ''}>
                    <input type="checkbox" checked={checked} onChange={() => toggle('cat', cats, c.slug)} />
                    <span>{c.name}</span>
                  </label>
                )
              })
            ) : (
              <span className="filter-empty">—</span>
            )}
          </div>
        </fieldset>
      )}
      {!brand && (
        <fieldset>
          <legend>{t('brand')}</legend>
          <div className="filter-list">
            {(fd?.carBrands ?? []).map(b => {
              const checked = bs.includes(b.slug)
              return (
                <label key={b.slug} className={checked ? 'on' : ''}>
                  <input type="checkbox" checked={checked} onChange={() => toggle('brand', bs, b.slug)} />
                  <span>{b.name}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}
      <div className="range">
        <fieldset style={{ border: 0, padding: 0 }}><legend>{t('model')}</legend>
          <select value={model} onChange={e => set({ model: e.target.value || null })}>
            <option value="">—</option>
            {availableModels.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}
            {model && !availableModels.some(m => m.slug === model) && <option value={model}>{model}</option>}
          </select></fieldset>
        <fieldset style={{ border: 0, padding: 0 }}><legend>{t('year')}</legend>
          <select value={year} onChange={e => set({ year: e.target.value || null })}>
            <option value="">—</option>
            {yearOptions.map(y => <option key={y} value={String(y)}>{y}</option>)}
            {year && !yearOptions.includes(Number(year)) && <option value={year}>{year}</option>}
          </select></fieldset>
      </div>
      <fieldset><legend>{t('condition')}</legend>
        <select value={cond} onChange={e => set({ cond: e.target.value || null })}>
          <option value="">—</option>
          {(fd?.conditions ?? []).map(c => <option key={c} value={c}>{t(`cond.${c}`)}</option>)}
        </select></fieldset>
      <fieldset><legend>{t('price')}</legend>
        <div className="range">
          <DebouncedInput key={`min${resetKey}`} type="number" min={0} placeholder={t('from')} value={min} onCommit={v => set({ min: v || null })} />
          <DebouncedInput key={`max${resetKey}`} type="number" min={0} placeholder={t('to')} value={max} onCommit={v => set({ max: v || null })} />
        </div></fieldset>
      <label className={`check ${stock ? 'on' : ''}`}><input type="checkbox" checked={stock} onChange={e => set({ stock: e.target.checked ? '1' : null })} /><span>{t('in.stock.only')}</span></label>
    </div>
  )

  return (
    <>
      <section className="page-head"><div className="container">
        <div className="crumbs"><Link to="/">{t('home')}</Link> / {brand || category ? <><Link to="/ehtiyat-hisseleri">{t('bread.parts')}</Link> / </> : null}<span>{title ?? t('bread.parts')}</span></div>
        <h1>{title ?? t('catalog.title')}</h1>{intro && <p>{intro}</p>}
      </div></section>
      <section className="section tight"><div className="container catalog">
        <aside className="side">{panel}</aside>
        {mobileOpen && <div className="sheet"><div className="sheet-top"><b>{t('filters')}</b><button onClick={() => setMobileOpen(false)} aria-label="close"><X /></button></div>{panel}
          <button className="btn btn-yellow btn-block" onClick={() => setMobileOpen(false)}>{t('search')} ({total})</button></div>}
        <div className={`results ${list.loading && list.data ? 'busy' : ''}`}>
          <div className="toolbar">
            <label className="tsearch"><Search size={16} /><DebouncedInput key={`q${resetKey}`} value={q} placeholder={t('search.ph')} onCommit={v => set({ q: v || null })} /></label>
            <button className="btn btn-outline btn-sm only-mobile" onClick={() => setMobileOpen(true)}><Filter size={15} />{t('filters')}</button>
            <label className="sort">{t('sort')}: <select value={sort} onChange={e => set({ sort: e.target.value === 'def' ? null : e.target.value })}>
              <option value="def">{t('sort.def')}</option><option value="asc">{t('sort.asc')}</option><option value="desc">{t('sort.desc')}</option><option value="name">{t('sort.name')}</option></select></label>
          </div>
          {hasFilters && (
            <div className="active-filters">
              {activeCatName && <button type="button" className="af-chip" onClick={() => set({ cat: null })}>{activeCatName} <X size={13} /></button>}
              {activeBrandName && <button type="button" className="af-chip" onClick={() => set({ brand: null, model: null })}>{activeBrandName} <X size={13} /></button>}
              {activeModelName && <button type="button" className="af-chip" onClick={() => set({ model: null })}>{activeModelName} <X size={13} /></button>}
              {year && <button type="button" className="af-chip" onClick={() => set({ year: null })}>{t('year')}: {year} <X size={13} /></button>}
              {activeCondName && <button type="button" className="af-chip" onClick={() => set({ cond: null })}>{activeCondName} <X size={13} /></button>}
              {(min || max) && <button type="button" className="af-chip" onClick={() => { set({ min: null, max: null }); setResetKey(k => k + 1) }}>{min || '0'} – {max || '∞'} ₼ <X size={13} /></button>}
              {stock && <button type="button" className="af-chip" onClick={() => set({ stock: null })}>{t('in.stock.only')} <X size={13} /></button>}
            </div>
          )}
          {filters.error || list.error ? <ErrorBox onRetry={filters.error ? filters.retry : list.retry} />
            : !list.data ? <Loading /> : <>
              <p className="count">{slice.length} {t('of')} {total} {t('shown')}</p>
              {slice.length ? <div className="grid g3">{slice.map(p => <ProductCard key={p.slug} p={p} />)}</div> : <p className="empty">{t('none')}</p>}</>}
          {list.data && pages > 1 && <nav className="pager" aria-label="pagination">
            <button disabled={cur === 1} onClick={() => goToPage(cur - 1)}>{t('prev')}</button>
            {pageNums.map((n, i) => <Fragment key={n}>{i > 0 && n - pageNums[i - 1] > 1 && <em>…</em>}<button className={n === cur ? 'on' : ''} onClick={() => goToPage(n)}>{n}</button></Fragment>)}
            <button disabled={cur === pages} onClick={() => goToPage(cur + 1)}>{t('next')}</button>
          </nav>}
        </div>
      </div></section>
      <AskBanner />
    </>
  )
}
