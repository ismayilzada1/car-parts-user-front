import { Fragment, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Filter, Search, X } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import DebouncedInput from '../components/DebouncedInput'
import { AskBanner } from '../components/Sections'
import { ErrorBox, Loading } from '../components/Status'
import { useLang } from '../context/Lang'
import { useQuery } from '../hooks/useQuery'
import { filtersQuery, productsQuery, type Option, type ProductQuery } from '../api/catalog'

const PER_PAGE = 9

interface Props { brand?: string; category?: string; title?: string; intro?: string }

export default function Catalog({ brand, category, title, intro }: Props) {
  const { t } = useLang()
  const [sp, setSp] = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [resetKey, setResetKey] = useState(0) // remounts the text inputs so "clear" also drops un-committed typing
  const q = sp.get('q') ?? ''
  const cats = category ? [category] : (sp.get('cat')?.split(',').filter(Boolean) ?? [])
  const bs = brand ? [brand] : (sp.get('brand')?.split(',').filter(Boolean) ?? [])
  const model = sp.get('model') ?? ''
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
  const clear = () => { setSp({}, { replace: true }); setResetKey(k => k + 1) }

  const filters = useQuery(filtersQuery)
  const fd = filters.data

  // Text/price inputs are debounced inside <DebouncedInput>, so the URL (and therefore this query) only changes
  // once typing pauses; every other control (checkboxes, sort, pager) applies immediately.
  const apiQuery: ProductQuery | null = fd ? {
    q, carBrands: bs, categories: cats,
    carModel: model || undefined, minPrice: min || undefined, maxPrice: max || undefined, in_stock: stock || undefined,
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
  const hasFilters = !!(q || model || min || max || stock || (!category && cats.length) || (!brand && bs.length))

  const panel = (
    <div className="filters">
      <div className="filters-head"><b>{t('filters')}</b>{hasFilters && <button className="link" onClick={clear}>{t('clear')}</button>}</div>
      {!category && <fieldset><legend>{t('category')}</legend><div className="filter-list">{(fd?.categories ?? []).map(c => (
        <label key={c.slug}><input type="checkbox" checked={cats.includes(c.slug)} onChange={() => toggle('cat', cats, c.slug)} />{c.name}</label>))}</div></fieldset>}
      {!brand && <fieldset><legend>{t('brand')}</legend><div className="filter-list">{(fd?.carBrands ?? []).map(b => (
        <label key={b.slug}><input type="checkbox" checked={bs.includes(b.slug)} onChange={() => toggle('brand', bs, b.slug)} />{b.name}</label>))}</div></fieldset>}
      <fieldset><legend>{t('model')}</legend>
        <select value={model} onChange={e => set({ model: e.target.value || null })}>
          <option value="">—</option>
          {availableModels.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          {model && !availableModels.some(m => m.slug === model) && <option value={model}>{model}</option>}
        </select></fieldset>
      <fieldset><legend>{t('price')}</legend>
        <div className="range">
          <DebouncedInput key={`min${resetKey}`} type="number" min={0} placeholder={t('from')} value={min} onCommit={v => set({ min: v || null })} />
          <DebouncedInput key={`max${resetKey}`} type="number" min={0} placeholder={t('to')} value={max} onCommit={v => set({ max: v || null })} />
        </div></fieldset>
      <label className="check"><input type="checkbox" checked={stock} onChange={e => set({ stock: e.target.checked ? '1' : null })} />{t('in.stock.only')}</label>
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
