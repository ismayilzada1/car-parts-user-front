import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, MapPin, Phone, MessageCircle, Clock } from 'lucide-react'
import { brandLogo, brandUrl } from '../data/brands'
import { filtersQuery } from '../api/catalog'
import { useQuery } from '../hooks/useQuery'
import { useBranches, useWhatsappNumber } from '../hooks/useBranches'
import { ErrorBox, Loading } from './Status'
import { faqs } from '../data/content'
import { useLang } from '../context/Lang'
import { formatPhone, waLink } from '../utils'
import { FaWhatsapp } from 'react-icons/fa'

export function BrandGrid() {
  const { t } = useLang()
  const { data, error, retry } = useQuery(filtersQuery)
  return (
    <>
      {error ? <ErrorBox onRetry={retry} /> : !data ? <Loading /> : <div className="brand-grid">
        {data.carBrands.map(b => (
          <Link key={b.slug} to={brandUrl(b.slug)} className="brand">
            <img src={brandLogo(b.slug)} alt={`${b.name} logo`} loading="lazy" decoding="async" onError={e => (e.currentTarget.style.display = 'none')} />
            <span>{b.name}</span>
          </Link>
        ))}
      </div>}
      <div className="ticks"><span>✓ {t('credit')}</span><span>✓ {t('delivery')}</span><span>✓ {t('original')}</span></div>
    </>
  )
}

export function FaqList({ limit }: { limit?: number }) {
  const { tr } = useLang()
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="faq">
      {faqs.slice(0, limit).map((f, i) => (
        <div key={i} className={`faq-item ${open === i ? 'open' : ''}`}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}><span>{tr(f.q)}</span><ChevronDown size={20} /></button>
          {open === i && <p>{tr(f.a)}</p>}
        </div>
      ))}
    </div>
  )
}

export function AskBanner() {
  const whatsappNumber = useWhatsappNumber()
  const { t } = useLang()
  return (
    <section className="ask"><div className="container ask-in">
      <div><h2>{t('ask.title')}</h2><p>{t('ask.text')}</p></div>
      <a className="btn btn-yellow btn-lg" href={waLink(t('wa.ask'), whatsappNumber)} target="_blank" rel="noreferrer"><MessageCircle size={18} />{t('ask.cta')}</a>
    </div></section>
  )
}

export function Branches() {
  const { t } = useLang()
  const { data, error, retry } = useBranches()

  return (
    <div className="branches">
      <h2>{t('visit.title')}</h2>

      <div className="branch-grid">
        {error ? (
          <ErrorBox onRetry={retry} />
        ) : !data ? (
          <Loading />
        ) : (
          data.map(b => (
            <div className="bcard" key={b.id}>
              <h3>{b.name} filialı</h3>
              <p>
                <MapPin size={16} />
                {b.address_line}, {b.city}
              </p>

              <p>
                <Phone size={16} />
                <a href={`tel:${b.phone_number}`}>{formatPhone(b.phone_number)}</a>
              </p>

              <p>
                <FaWhatsapp size={18} color="#25D366" />
                <a href={`https://wa.me/${(b.whatsapp_number || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                  {formatPhone(b.whatsapp_number)}
                </a>
              </p>

              <p>
                <Clock size={16} />
                {b.opening_hours?.display}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
