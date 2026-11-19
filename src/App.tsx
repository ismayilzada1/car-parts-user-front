import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
// import { BlogList, BlogPostPage } from './pages/Blog'
import { About, Contact, FaqPage } from './pages/Misc'
import NotFound from './pages/NotFound'
import { filtersQuery } from './api/catalog'
import { useQuery } from './hooks/useQuery'
import { ErrorBox, Loading } from './components/Status'
import { useLang } from './context/Lang'

/** Resolves /:brand-ehtiyat-hisseleri brand pages. */
function BrandPage() {
  const { slug = '' } = useParams()
  const { t } = useLang()
  const key = slug.replace(/-ehtiyat-hisseleri$/, '')
  const { data, error, retry } = useQuery(filtersQuery)
  if (key === slug) return <NotFound />
  if (error) return <section className="section"><div className="container"><ErrorBox onRetry={retry} /></div></section>
  if (!data) return <section className="section"><div className="container"><Loading /></div></section>
  const b = data.carBrands.find(x => x.slug === key)
  if (!b) return <NotFound />
  return <Catalog key={b.slug} brand={b.slug} title={`${b.name} ${t('bread.parts').toLowerCase()}`} />
}

export default function App() {
  const { t } = useLang()
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="ehtiyat-hisseleri" element={<Catalog />} />
        <Route path="ehtiyat-hisseleri/:slug" element={<ProductPage />} />
        <Route path="yaglar" element={<Catalog category="yaglar" title={t('oils.title')} />} />
        <Route path="haqqimizda" element={<About />} />
        {/* <Route path="bloq" element={<BlogList />} /> */}
        {/* <Route path="bloq/:slug" element={<BlogPostPage />} /> */}
        <Route path="suallar" element={<FaqPage />} />
        <Route path="elaqe" element={<Contact />} />
        <Route path="kateqoriya" element={<Navigate to="/ehtiyat-hisseleri" replace />} />
        <Route path=":slug" element={<BrandPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
