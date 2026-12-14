'use client'

import { useEffect, useState } from 'react'

export const CONSENT_KEY = 'tt-consent'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * Çerez bildirimi (Google Consent Mode v2).
 * Analytics varsayılan olarak "reddedildi" başlar (layout'taki betik); seçim tarayıcıda saklanır.
 */
export default function CookieNotice() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_KEY)) {
        const t = window.setTimeout(() => setShow(true), 2400) // açılış animasyonunun önüne geçmesin
        return () => window.clearTimeout(t)
      }
    } catch {
      /* localStorage kapalıysa bildirimi göstermeyiz; Analytics reddedilmiş kalır */
    }
  }, [])

  const choose = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied')
    } catch {}
    window.gtag?.('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' })
    setShow(false)
  }

  if (!show) return null

  return (
    <div
      role="region"
      aria-label="Çerez bildirimi"
      className="fixed inset-x-3 bottom-3 z-[90] animate-sheet border border-gray-900 bg-white/95 p-4 text-gray-900 shadow-[6px_6px_0_0_rgba(17,17,17,0.08)] backdrop-blur-sm motion-reduce:animate-none sm:inset-x-auto sm:bottom-6 sm:left-[calc(50%-170px)] sm:w-[340px]"
    >
      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">çerezler</div>
      <p className="text-[13px] leading-snug text-gray-600">
        Ziyaretleri anonim olarak saymak için Google Analytics çerezlerini kullanmak istiyorum. İzin vermezsen çerez
        yazılmaz.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-full bg-gray-900 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-gray-700"
        >
          kabul et
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-full border border-gray-300 px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900"
        >
          reddet
        </button>
      </div>
    </div>
  )
}
