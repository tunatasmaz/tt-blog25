import Link from 'next/link'
import ContourBackground from '@/components/contour-background'
import { EMAIL, SOCIALS } from '@/lib/site'

const PAGES = [
  { href: '/kitap-tavsiyeleri', label: 'kitap tavsiyeleri' },
  { href: '/siir-kitabi', label: 'şiir kitabı', note: '2015' },
]

type Props = {
  current: string
  title: string
  intro: React.ReactNode
  children: React.ReactNode
}

/**
 * Alt sayfaların ortak iskeleti: ana sayfadaki künye dili.
 * Solda sabit künye (başlık, açıklama, geçişler, iletişim), sağda içerik, arkada harita çizgileri.
 */
export default function PageShell({ current, title, intro, children }: Props) {
  return (
    <div className="relative isolate min-h-screen bg-white text-gray-900">
      <ContourBackground />

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-10 md:px-12 lg:grid-cols-[330px_1fr] lg:gap-20 lg:py-16">
        <aside className="lg:sticky lg:top-16 lg:h-fit">
          <Link
            href="/"
            className="group inline-flex animate-rise items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400 hover:text-gray-900 motion-reduce:animate-none"
          >
            <span className="transition-transform group-hover:-translate-x-0.5">←</span> Tuna Taşmaz
          </Link>

          <h1
            className="mt-6 animate-rise text-3xl font-medium leading-none tracking-tight motion-reduce:animate-none md:text-[42px]"
            style={{ animationDelay: '80ms' }}
          >
            {title}
          </h1>
          <div
            className="my-6 h-px w-10 origin-left animate-draw bg-gray-900 motion-reduce:animate-none"
            style={{ animationDelay: '160ms' }}
          />
          <div
            className="animate-rise space-y-2 text-[14px] leading-snug text-gray-600 motion-reduce:animate-none"
            style={{ animationDelay: '220ms' }}
          >
            {intro}
          </div>

          <Also current={current} className="mt-8 hidden lg:block" />
        </aside>

        <section className="min-w-0">
          {children}
          {/* Telefonda geçişler içerikten sonra gelir */}
          <Also current={current} className="mt-14 lg:hidden" />
        </section>
      </div>
    </div>
  )
}

function Also({ current, className }: { current: string; className: string }) {
  return (
    <div
      className={`animate-rise border-t border-gray-200 pt-3 motion-reduce:animate-none ${className}`}
            style={{ animationDelay: '320ms' }}
          >
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">ayrıca</div>
            <ul className="space-y-1 text-[15px]">
              <li>
                <Link href="/" className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                  yol haritası <span className="text-gray-400">· projeler</span>
                  <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                </Link>
              </li>
              {PAGES.filter((p) => p.href !== current).map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                    {p.label} {p.note && <span className="text-gray-400">· {p.note}</span>}
                    <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${EMAIL}`} className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                  iletişim <span className="text-gray-400">· {EMAIL}</span>
                  <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                </a>
              </li>
            </ul>
            <div className="mt-3 flex gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-gray-400">
              {SOCIALS.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="hover:text-gray-900">
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
  )
}
