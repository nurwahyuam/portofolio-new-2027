import { LoaderCircle } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { NETWORK_ERROR } from '../services/errors'

export function Loading() {
  const { t } = useLang()
  return <div role="status" aria-label={t('state.loading')} className="grid min-h-[60vh] place-items-center text-muted"><LoaderCircle className="animate-spin" /></div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useLang()
  const text = !message ? t('state.noData') : message === NETWORK_ERROR ? t('state.network') : message
  return (
    <div role="alert" className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-5 text-center">
      <div>
        <p className="font-display text-xl font-bold">{t('state.wrong')}</p>
        <p className="mt-2 text-sm text-muted">{text}</p>
        {onRetry && <button onClick={onRetry} className="mt-5 rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg">{t('state.retry')}</button>}
      </div>
    </div>
  )
}
