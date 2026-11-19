import { useLang } from '../context/Lang'

export function Loading() { const { t } = useLang(); return <p className="state" role="status">{t('loading')}</p> }
export function ErrorBox({ onRetry }: { onRetry?: () => void }) {
  const { t } = useLang()
  return <div className="state error" role="alert"><p>{t('error')}</p>{onRetry && <button className="btn btn-outline btn-sm" onClick={onRetry}>{t('retry')}</button>}</div>
}
