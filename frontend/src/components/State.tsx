import { LoaderCircle } from 'lucide-react'

export function Loading() {
  return <div role="status" aria-label="Loading" className="grid min-h-[60vh] place-items-center text-muted"><LoaderCircle className="animate-spin" /></div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-5 text-center">
      <div>
        <p className="font-display text-xl font-bold">Something went wrong</p>
        <p className="mt-2 text-sm text-muted">{message}</p>
        {onRetry && <button onClick={onRetry} className="mt-5 rounded-full border border-line px-5 py-2 text-sm transition-colors hover:border-fg">Try again</button>}
      </div>
    </div>
  )
}
