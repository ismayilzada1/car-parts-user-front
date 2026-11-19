import { Link } from 'react-router-dom'
import { useLang } from '../context/Lang'
export default function NotFound() {
  const { t } = useLang()
  return <section className="section"><div className="container center"><h1 className="h2">404</h1><p className="sub">{t('notfound')}</p><Link className="btn btn-yellow" to="/">{t('back')}</Link></div></section>
}
