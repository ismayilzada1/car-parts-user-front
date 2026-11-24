import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, CreditCard, Truck, BadgeCheck, Star, Car, Search, X } from 'lucide-react'
import { useLang } from '../context/Lang'
import { BrandGrid, FaqList, AskBanner } from '../components/Sections'
import ProductCard from '../components/ProductCard'
import { reviews } from '../data/content'
import { ErrorBox, Loading } from '../components/Status'
import { useQuery } from '../hooks/useQuery'
import { filtersQuery, productsQuery } from '../api/catalog'
import { waLink } from '../utils'
import { useWhatsappNumber } from '../hooks/useBranches'
import { formatSavedCar, savedCarCatalogUrl, useGarage } from '../hooks/useGarage'

const homeProducts = productsQuery({ limit: 8 })

function GarageBar() {
  const { t } = useLang()
  const navigate = useNavigate()
  const { data: fd } = useQuery(filtersQuery)
  const { car, setCar } = useGarage()

  const [brandSlug, setBrandSlug] = useState(car?.brand ?? '')
  const [modelSlug, setModelSlug] = useState(car?.model ?? '')
  const [year, setYear] = useState(car?.year ?? '')

  useEffect(() => {
    if (car) {
      setBrandSlug(car.brand)
      setModelSlug(car.model ?? '')
      setYear(car.year ?? '')
    }
  }, [car?.brand, car?.model, car?.year])

  const selectedBrand = fd?.carBrands.find(b => b.slug === brandSlug)
  const models = selectedBrand?.models ?? []
  const yearOptions: number[] = []
  if (fd?.years) {
    for (let y = fd.years.max; y >= fd.years.min; y--) yearOptions.push(y)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!brandSlug) {
      navigate('/ehtiyat-hisseleri')
      return
    }
    const selectedModel = models.find(m => m.slug === modelSlug)
    const nextCar = {
      brand: brandSlug,
      brandName: selectedBrand?.name ?? brandSlug,
      model: selectedModel ? selectedModel.slug : undefined,
      modelName: selectedModel ? selectedModel.name : undefined,
      year: year || undefined,
    }
    setCar(nextCar)
    navigate(savedCarCatalogUrl(nextCar))
  }

  return (
    <form className="garage-bar" onSubmit={onSubmit}>
      <div className="garage-bar-head">
        <div className="garage-bar-title">
          <Car size={18} />
          <span>{t('garage.title')}</span>
        </div>
        {car && (
          <div className="garage-pill active">
            <Link to={savedCarCatalogUrl(car)} className="garage-pill-link">
              <Car size={14} />
              <span>{t('garage.mycar')}: {formatSavedCar(car)}</span>
            </Link>
            <button
              type="button"
              className="garage-pill-clear"
              onClick={() => { setCar(null); setBrandSlug(''); setModelSlug(''); setYear('') }}
              aria-label={t('clear')}
            >
              <X size={13} />
            </button>
          </div>
        )}
      </div>
      <div className="garage-bar-grid">
        <select
          value={brandSlug}
          onChange={e => { setBrandSlug(e.target.value); setModelSlug('') }}
          aria-label={t('garage.brand')}
        >
          <option value="">{t('garage.brand')}</option>
          {(fd?.carBrands ?? []).map(b => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </select>

        <select
          value={modelSlug}
          onChange={e => setModelSlug(e.target.value)}
          disabled={!brandSlug || models.length === 0}
          aria-label={t('garage.model')}
        >
          <option value="">{t('garage.model')}</option>
          {models.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}
        </select>

        <select
          value={year}
          onChange={e => setYear(e.target.value)}
          aria-label={t('garage.year')}
        >
          <option value="">{t('garage.year')}</option>
          {yearOptions.map(y => <option key={y} value={String(y)}>{y}</option>)}
        </select>

        <button type="submit" className="btn btn-yellow">
          <Search size={17} />
          {t('garage.find')}
        </button>
      </div>
    </form>
  )
}

export default function Home() {
  const { t, tr } = useLang()
  const wa = useWhatsappNumber()
  const latest = useQuery(homeProducts)
  const searched = latest.data?.items.slice(4, 8) ?? []
  const state = latest.error ? <ErrorBox onRetry={latest.retry} /> : !latest.data ? <Loading /> : null
  const benefits = [{ i: BadgeCheck, k: 'b1' }, { i: CreditCard, k: 'b2' }, { i: Truck, k: 'b3' }, { i: ShieldCheck, k: 'b4' }]
  return (
    <>
      <section className="hero"><div className="container hero-in">
        <h1>{t('hero.title')}</h1>
        <a className="btn btn-yellow btn-lg" href={waLink(t('wa.ask'), wa)} target="_blank" rel="noreferrer">{t('hero.cta')}</a>
        <GarageBar />
      </div></section>

      <section className="section"><div className="container center">
        <h2 className="h2">{t('brands.title')}</h2><p className="sub">{t('brands.sub')}</p>
        <h3 className="h3">{t('brands.pick')}</h3>
        <BrandGrid />
        <Link className="btn btn-dark" to="/ehtiyat-hisseleri">{t('all.products')}</Link>

      </div></section>

      <section className="section alt"><div className="container">
        <h2 className="h2 center">{t('why.title')}</h2><p className="sub center">{t('why.text')}</p>
        <div className="benefits">{benefits.map(b => <div key={b.k} className="benefit"><b.i size={34} /><h4>{t(`${b.k}.t`)}</h4><p>{t(`${b.k}.d`)}</p></div>)}</div>
      </div></section>

      {/* <section className="section"><div className="container">
        <h2 className="h2 center">{t('popular.title')}</h2><p className="sub center">{t('popular.sub')}</p>
        {state ?? <div className="grid">{best.map(p => <ProductCard key={p.slug} p={p} />)}</div>}
        <div className="center mt"><Link className="btn btn-outline" to="/ehtiyat-hisseleri">{t('more')}</Link></div>
      </div></section> */}
      <AskBanner />

      <section className="section"><div className="container">
        <h2 className="h2 center">{t('searched.title')}</h2><p className="sub center">{t('searched.sub')}</p>
        {state ?? <div className="grid">{searched.map(p => <ProductCard key={p.slug} p={p} />)}</div>}
        <div className="center mt"><Link className="btn btn-outline" to="/ehtiyat-hisseleri">{t('more')}</Link></div>
      </div></section>

      {/* <section className="section alt"><div className="container center">
        <h2 className="h2">{t('cats.title')}</h2><p className="sub">{t('cats.sub')}</p>
        <div className="chips">{popularSearches.map(c => <Link key={c.q} className="chip" to={`/ehtiyat-hisseleri?q=${encodeURIComponent(c.q)}`}>{c.label}</Link>)}</div>
      </div></section> */}

      <section className="section"><div className="container">
        <h2 className="h2 center">{t('reviews.title')}</h2>
        <div className="reviews">{reviews.map(r => (
          <figure key={r.name} className="review"><div className="stars">{[0,1,2,3,4].map(i => <Star key={i} size={16} fill="currentColor" />)}</div>
            <blockquote>{tr(r.text)}</blockquote><figcaption><span className="avatar">{r.name[0]}</span>{r.name}</figcaption></figure>))}</div>
      </div></section>

      {/* <section className="section alt"><div className="container">
        <h2 className="h2 center">{t('blog.title')}</h2>
        <div className="blog-grid">{posts.map(p => (
          <article key={p.slug} className="post"><div className="post-img"><span className="tag">{tr(p.tag)}</span></div>
            <h3><Link to={`/bloq/${p.slug}`}>{tr(p.title)}</Link></h3><p>{tr(p.excerpt)}</p>
            <Link className="more" to={`/bloq/${p.slug}`}>{t('read')} →</Link></article>))}</div>
        <div className="center mt"><Link className="btn btn-outline" to="/bloq">{t('more')}</Link></div>
      </div></section> */}

      <section className="section"><div className="container narrow">
        <h2 className="h2 center">{t('faq.title')}</h2><FaqList limit={5} />
      </div></section>
    </>
  )
}
