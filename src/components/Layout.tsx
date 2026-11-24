import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react'
import { useLang } from '../context/Lang'
import { PHONE, EMAIL } from '../data/content'
import { waLink } from '../utils'
import { Branches } from './Sections'
import { useWhatsappNumber } from '../hooks/useBranches'
import {
  closeBranchChoiceModal,
  onBranchChoiceRequest,
  openPartInquiry,
  type BranchChoiceRequest,
} from '../api/catalog'

const nav = [
  { to: '/ehtiyat-hisseleri', k: 'nav.parts' }, { to: '/ehtiyat-hisseleri?cat=yaglar', k: 'nav.oils' }, { to: '/haqqimizda', k: 'nav.about' },
  { to: '/suallar', k: 'nav.faq' }, { to: '/elaqe', k: 'nav.contact' },
]

function Logo() { return <Link to="/" className="logo" aria-label="Elxan Avto"><img src="/logo.png" alt="Elxan Avto" width={195} height={96} /></Link> }

/** "Parts" and "Oils" share a pathname, so the query string decides which of the two is highlighted. */
function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLang()
  const oils = useLocation().search.includes('cat=yaglar')
  return (
    <>
      {nav.map(n => (
        <NavLink key={n.to} to={n.to} end onClick={onNavigate}
          className={({ isActive }) => (n.k === 'nav.parts' ? isActive && !oils : n.k === 'nav.oils' ? isActive && oils : isActive) ? 'active' : ''}>
          {t(n.k)}
        </NavLink>
      ))}
    </>
  )
}

function Header({ whatsappNumber }: { whatsappNumber: string }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])
  return (
    <header className="header">
      <div className="container header-in">
        <Logo />
        <nav className="nav-desktop"><NavLinks /></nav>
        <button className="burger" aria-label={t('nav.menu')} onClick={() => setOpen(true)}><Menu /></button>
      </div>
      <div className={`drawer ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
        <aside onClick={e => e.stopPropagation()}>
          <div className="drawer-top"><Logo /><button onClick={() => setOpen(false)} aria-label="close"><X /></button></div>
          <h4>{t('nav.menu')}</h4>
          <NavLinks onNavigate={() => setOpen(false)} />
          <div className="drawer-cta">
            <a className="btn btn-dark" href={`tel:${PHONE.replace(/\s/g, '')}`}><Phone size={16} />{t('call')}</a>
            <a className="btn btn-yellow" href={waLink(t('wa.ask'), whatsappNumber)} target="_blank" rel="noreferrer"><MessageCircle size={16} />{t('chat')}</a>
          </div>
        </aside>
      </div>
    </header>
  )
}

function Footer() {
  const { t } = useLang()
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <Branches />
        <div className="footer-bottom">
          <Logo />
          <nav className="footer-nav" aria-label={t('nav.title')}>
            <span className="footer-nav-title">{t('nav.title')}</span>
            <div className="footer-links">{nav.map(n => <Link key={n.to} to={n.to}>{t(n.k)}</Link>)}</div>
          </nav>
        </div>
        <div className="copy"><span>{t('copyright')}</span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
      </div>
    </footer>
  )
}

function BranchChoiceModal() {
  const { t, tr } = useLang()
  const [req, setReq] = useState<BranchChoiceRequest | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => onBranchChoiceRequest(setReq), [])

  if (!req) return null
  const { product, fallbackUrl } = req

  return (
    <div className="bmodal-backdrop" onClick={() => closeBranchChoiceModal()}>
      <div className="bmodal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="bmodal-head">
          <b>{t('branch.pick')}</b>
          <button type="button" onClick={() => closeBranchChoiceModal()} aria-label="close">
            <X size={18} />
          </button>
        </div>
        <p className="bmodal-sub">{t('branch.modal.sub')}</p>
        <div className="bmodal-part">{tr(product.name)}</div>
        <div className="bmodal-list">
          {product.stockedBranches.map(b => (
            <button
              key={b.id}
              type="button"
              className="bmodal-item"
              disabled={busyId !== null}
              onClick={async () => {
                setBusyId(b.id)
                try {
                  await openPartInquiry(product.id, product.slug, fallbackUrl, b.id)
                  closeBranchChoiceModal()
                } finally {
                  setBusyId(null)
                }
              }}
            >
              <div className="bmodal-item-info">
                <b>{b.name} filialı</b>
                {(b.address_line || b.city) && (
                  <span>
                    <MapPin size={13} />
                    {[b.address_line, b.city].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
              <span className="bmodal-item-cta">
                <MessageCircle size={16} />
                WhatsApp
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const { t } = useLang()
  const { pathname } = useLocation()
  const whatsappNumber = useWhatsappNumber()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Header whatsappNumber={whatsappNumber} />
      <main><Outlet /></main>
      <Footer />
      <BranchChoiceModal />
      <a className="wa-float" href={waLink(t('wa.ask'), whatsappNumber)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={26} /></a>
    </>
  )
}
