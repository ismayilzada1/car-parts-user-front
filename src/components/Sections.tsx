import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, MapPin, Phone, MessageCircle, Clock } from 'lucide-react'
import { brandLogo, brandUrl } from '../data/brands'
import { filtersQuery } from '../api/catalog'
import { useQuery } from '../hooks/useQuery'
import { useBranches, useWhatsappNumber } from '../hooks/useBranches'
import { ErrorBox, Loading } from './Status'
import { BranchMap } from './BranchMap'
import { faqs } from '../data/content'
import { useLang } from '../context/Lang'
import { formatPhone, waLink, getOpeningHoursLinesAz } from '../utils'
import { FaWhatsapp } from 'react-icons/fa'
import { SiApple, SiWaze, SiGooglemaps } from 'react-icons/si'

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
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null)

  return (
    <div className="branches">
      <h2>{t('visit.title')}</h2>

      <div className="branch-grid">
        {error ? (
          <ErrorBox onRetry={retry} />
        ) : !data ? (
          <Loading />
        ) : (
          data.map(b => {
            const hasCoords = typeof b.latitude === 'number' && typeof b.longitude === 'number'
            return (
              <div className={`bcard${selectedBranchId === b.id ? ' active' : ''}`} key={b.id}>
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

                <div className="bcard-hours-wrap">
                  <Clock size={16} />
                  <div className="bcard-hours">
                    {getOpeningHoursLinesAz(b.opening_hours).map((row, idx) => (
                      <div className="bcard-hour-row" key={idx}>
                        <span className="bcard-hour-days">{row.days}</span>
                        {row.hours && (
                          <span className={`bcard-hour-time${row.closed ? ' closed' : ''}`}>
                            {row.hours}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {hasCoords && (
                  <div className="bcard-actions bcard-nav-links">
                    <a
                      className="bcard-nav-btn apple"
                      href={`https://maps.apple.com/?daddr=${b.latitude},${b.longitude}&dirflg=d`}
                      target="_blank"
                      rel="noreferrer"
                      title="Apple Maps"
                      aria-label="Apple Maps"
                    >
                      <SiApple size={18} />
                    </a>
                    <a
                      className="bcard-nav-btn waze"
                      href={`https://waze.com/ul?ll=${b.latitude},${b.longitude}&navigate=yes`}
                      target="_blank"
                      rel="noreferrer"
                      title="Waze"
                      aria-label="Waze"
                    >
                      <SiWaze size={18} />
                    </a>
                    <a
                      className="bcard-nav-btn google"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      title="Google Maps"
                      aria-label="Google Maps"
                    >
                      <SiGooglemaps size={18} />
                    </a>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {data && data.length > 0 && (
        <BranchMap
          branches={data}
          selectedBranchId={selectedBranchId}
          onSelectBranch={setSelectedBranchId}
        />
      )}
    </div>
  )
}
