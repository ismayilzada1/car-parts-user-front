import { useMemo, useState, type MouseEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, X, CreditCard, MessageCircle, ShieldCheck, Truck, Award, Clock } from 'lucide-react'
import { handleProductWhatsappClick, productQuery, productsQuery, publicConfigQuery, relatedFromCache, type ProductPerk } from '../api/catalog'
import { brandUrl } from '../data/brands'
import { ErrorBox, Loading } from '../components/Status'
import { useQuery } from '../hooks/useQuery'
import { useLang } from '../context/Lang'
import ProductCard, { ProductImage } from '../components/ProductCard'
import { productTitle, productUrl, waLink } from '../utils'
import { useWhatsappNumber } from '../hooks/useBranches'
import { doesPartFitSavedCar, formatSavedCar, useGarage } from '../hooks/useGarage'
import NotFound from './NotFound'

export default function ProductPage() {
  const { slug = '' } = useParams()
  const { t, tr } = useLang()
  const wa = useWhatsappNumber()
  const { car: savedCar } = useGarage()
  const [sending, setSending] = useState(false)
  const prod = useQuery(productQuery(slug))
  const cfg = useQuery(publicConfigQuery)
  const p = prod.data ?? undefined
  // Related items come from products the catalog already loaded; only a direct visit (empty cache) requests them.
  const cachedRelated = useMemo(() => (p ? relatedFromCache(p, 4) : []), [p?.id])
  const rel = useQuery(p && p.brand && cachedRelated.length < 4 ? productsQuery({ carBrands: [p.brand], pageSize: 5 }) : null)
  if (prod.error) return <section className="section"><div className="container"><ErrorBox onRetry={prod.retry} /></div></section>
  if (prod.data === undefined && prod.loading) return <section className="section"><div className="container"><Loading /></div></section>
  if (!p) return <NotFound />
  const related = cachedRelated.length >= 4 ? cachedRelated : (rel.data?.items ?? []).filter(x => x.id !== p.id).slice(0, 4)
  const url = productUrl(p.slug)
  const fallbackHref = waLink(`${t('wa.product')} ${tr(p.name)} (${p.code}) — ${url}`, wa)
  return (
    <>
      <section className="page-head"><div className="container">
        <div className="crumbs"><Link to="/">{t('home')}</Link> / <Link to="/ehtiyat-hisseleri">{t('bread.parts')}</Link> / <Link to={brandUrl(p.brand)}>{p.brandName}</Link> / <span>{tr(p.name)}</span></div>
      </div></section>
      <section className="section tight"><div className="container pdp">
        <div className="pdp-img"><ProductImage p={p} big /></div>
        <div className="pdp-info">
          <h1>{productTitle(p, tr(p.name))}</h1>
          <div className="meta"><span>{t('brand')}: <Link to={brandUrl(p.brand)}>{p.brandName}</Link></span>{p.model && <span>{t('model')}: {p.model}</span>}
            <span>{t('category')}: {p.categoryName}</span>{p.condition && <span>{t('condition')}: {t(`cond.${p.condition}`)}</span>}<span>{t('product.code')}: {p.code}</span>{p.oemNumber && <span>{t('product.oem')}: {p.oemNumber}</span>}</div>
          <div className={`stock ${p.in_stock ? 'in' : 'out'}`}>
            {p.in_stock ? <Check size={16} /> : <X size={16} />}
            {p.in_stock ? t('in.stock') : t('out.stock')}
          </div>
          {doesPartFitSavedCar(p, savedCar) && savedCar && (
            <div className="stock yes" style={{ marginLeft: 8 }}>
              <Check size={16} />
              {t('garage.fits')} ({formatSavedCar(savedCar)})
            </div>
          )}

          <div className="pdp-price">{p.oldPrice && <s>{p.oldPrice} ₼</s>}{p.price} ₼</div>
          <a
            className="btn btn-whatsapp btn-lg"
            href={fallbackHref}
            aria-busy={sending}
            onClick={async (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault()
              if (sending) return
              setSending(true)
              try {
                await handleProductWhatsappClick(p, fallbackHref)
              } finally {
                setSending(false)
              }
            }}
          >
            <MessageCircle size={20} />
            {t('order.wa')}
          </a>
          {(() => {
            const fallbackPerks: ProductPerk[] = [
              { icon: 'shield', text: t('b4.d') },
              { icon: 'credit', text: t('b2.d') },
              { icon: 'truck', text: t('b3.d') },
            ]
            const perks = cfg.data !== undefined ? cfg.data.product_perks : fallbackPerks
            if (!perks.length) return null
            const renderIcon = (icon: string) => {
              switch (icon) {
                case 'shield': return <ShieldCheck size={18} />
                case 'credit': return <CreditCard size={18} />
                case 'truck': return <Truck size={18} />
                case 'award': return <Award size={18} />
                case 'clock': return <Clock size={18} />
                default: return <Check size={18} />
              }
            }
            return (
              <ul className="perks">
                {perks.map((perk, idx) => (
                  <li key={`${perk.icon}-${idx}`}>{renderIcon(perk.icon)}{perk.text}</li>
                ))}
              </ul>
            )
          })()}
          {tr(p.description) && <><h3>{t('product.desc')}</h3><p>{tr(p.description)}</p></>}
          {p.compat.length > 0 && <><h3>{t('product.compat')}</h3><ul className="compat">{p.compat.map(c => <li key={c}><Check size={14} />{c}</li>)}</ul></>}
        </div>
      </div></section>
      {related.length > 0 && <section className="section alt"><div className="container"><h2 className="h2 center">{t('related')}</h2><div className="grid">{related.map(r => <ProductCard key={r.slug} p={r} />)}</div></div></section>}
    </>
  )
}
