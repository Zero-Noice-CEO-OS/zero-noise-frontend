import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'

export default function MobileSplash({ launch = false }: { launch?: boolean }) {
  return (
    <div className="zn-mobile-splash zn-mobile-atmosphere" data-launch={launch || undefined} role="status">
      <ZeroNoiseLogo className="zn-mobile-wordmark" />
      <span className="zn-mobile-loading-track" aria-hidden="true" />
      <span className="sr-only">Initializing workspace…</span>
    </div>
  )
}
