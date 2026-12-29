import { memo, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Cog } from 'lucide-react'
import type { Product } from '../data/types'
import { useLang } from '../context/Lang'
import { productTitle, productUrl, waLink } from '../utils'
import { useWhatsappNumber } from '../hooks/useBranches'
import { handleProductWhatsappClick } from '../api/catalog'

export function ProductImage({ p, big }: { p: Product; big?: boolean }) {
  const { t } = useLang()
  return (
    <div className={`pimg ${big ? 'big' : ''}`} data-cat={p.category}>
      {p.condition && <span className="pbrand">{t(`cond.${p.condition}`)}</span>}
      {p.image ? <img src={p.image} alt={p.name.az} loading={big ? 'eager' : 'lazy'} decoding="async" /> : <Cog size={big ? 110 : 56} strokeWidth={1.2} />}
    </div>
  )
}

/** Memoised: product objects are stable between renders, so list re-renders don't repaint every card. */
export default memo(function ProductCard({ p }: { p: Product }) {
  const { tr, t } = useLang()
  const wa = useWhatsappNumber()
  const [sending, setSending] = useState(false)
  const to = `/ehtiyat-hisseleri/${p.slug}`
  const title = productTitle(p, tr(p.name))
  const fallbackHref = waLink(`${t('wa.product')} ${productUrl(p.slug)}`, wa)
  const onInquiry = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    try { await handleProductWhatsappClick(p, fallbackHref) } finally { setSending(false) }
  }
  return (
    <article className="card">
      <Link to={to} className="card-img"><ProductImage p={p} /></Link>
      <div className="card-body">
        <Link to={to} className="card-title" title={tr(p.name)}>{title}</Link>
        {p.compat.length > 0 && (
          <div className="card-compat" title={p.compat.join(', ')}>
            {p.compat[0]}
            {p.compat.length > 1 ? ` +${p.compat.length - 1}` : ''}
          </div>
        )}
        <div className="card-price">{p.oldPrice && <s>{p.oldPrice} ₼</s>}{p.price} ₼</div>
        <a className="btn btn-yellow btn-block" href={fallbackHref} onClick={onInquiry} aria-busy={sending}>{t('get')}</a>
      </div>
    </article>
  )
})
