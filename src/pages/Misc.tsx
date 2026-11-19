import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../context/Lang'
import { FaqList, AskBanner, Branches } from '../components/Sections'
import { waLink } from '../utils'
import { useWhatsappNumber } from '../hooks/useBranches'

const Head = ({ title }: { title: string }) => {
  const { t } = useLang()
  return <section className="page-head"><div className="container"><div className="crumbs"><Link to="/">{t('home')}</Link> / <span>{title}</span></div><h1>{title}</h1></div></section>
}
export function About() {
  const { t } = useLang()
  return <><Head title={t('about.title')} /><section className="section tight"><div className="container narrow article"><p>{t('about.text')}</p><p>{t('why.text')}</p></div></section><AskBanner /></>
}
export function FaqPage() {
  const { t } = useLang()
  return <><Head title={t('faq.page')} /><section className="section tight"><div className="container narrow"><FaqList /></div></section><AskBanner /></>
}
export function Contact() {
  const { t } = useLang()
  const wa = useWhatsappNumber()
  const [name, setName] = useState(''), [msg, setMsg] = useState('')
  return (
    <><Head title={t('contact.title')} />
      <section className="section tight"><div className="container narrow">
        <div className="form">
          <input placeholder={t('form.name')} value={name} onChange={e => setName(e.target.value)} />
          <textarea rows={5} placeholder={t('form.msg')} value={msg} onChange={e => setMsg(e.target.value)} />
          <a className="btn btn-whatsapp btn-lg" href={waLink(`${t('wa.ask')}${name ? `\n${name}` : ''}${msg ? `\n${msg}` : ''}`, wa)} target="_blank" rel="noreferrer">{t('form.send')}</a>
        </div></div></section>
      <section className="section alt"><div className="container"><Branches /></div></section></>
  )
}
