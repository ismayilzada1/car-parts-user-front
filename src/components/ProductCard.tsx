import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Cog } from 'lucide-react'
import type { Product } from '../data/types'
import { useLang } from '../context/Lang'
import { productTitle, productUrl, waLink } from '../utils'
import { useWhatsappNumber } from '../hooks/useBranches'

export function ProductImage({ p, big }: { p: Product; big?: boolean }) {
  return (
    <div className={`pimg ${big ? 'big' : ''}`} data-cat={p.category}>
      {p.image ? <img src={p.image} alt={p.name.az} loading={big ? 'eager' : 'lazy'} decoding="async" /> : <Cog size={big ? 110 : 56} strokeWidth={1.2} />}
    </div>
  )
}

/** Memoised: product objects are stable between renders, so list re-renders don't repaint every card. */
export default memo(function ProductCard({ p }: { p: Product }) {
  const { tr, t } = useLang()
  const wa = useWhatsappNumber()
  const to = `/ehtiyat-hisseleri/${p.slug}`
  const title = productTitle(p, tr(p.name))
  return (
    <article className="card">
      <Link to={to} className="card-img"><ProductImage p={p} /></Link>
      <div className="card-body">
        <Link to={to} className="card-title" title={tr(p.name)}>{title}</Link>
        <div className="card-price">{p.oldPrice && <s>{p.oldPrice} ₼</s>}{p.price} ₼</div>
        <a className="btn btn-yellow btn-block" href={waLink(`${t('wa.product')} ${productUrl(p.slug)}`, wa)} target="_blank" rel="noreferrer">{t('get')}</a>
      </div>
    </article>
  )
})
