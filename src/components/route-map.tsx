'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import ContourBackground from '@/components/contour-background'
import { projects, type ProjectItem, type ProjectLink } from '@/lib/projects'

/**
 * "Yol haritası": projeler bir haritadaki duraklar, aralarından tek bir yol geçiyor.
 * Yol son duraktan sonra ekranın dışına doğru devam ediyor.
 */

// Durakların ekran üzerindeki yerleri (genişlik, yükseklik oranı), projects sırasıyla
const STOPS: [number, number][] = [
  [0.41, 0.46],
  [0.5, 0.7],
  [0.58, 0.3],
  [0.7, 0.58],
  [0.77, 0.28],
  [0.86, 0.78],
]
// Bu orandan sağdaki durakların etiketi ve kartı sola açılır
const FLIP_X = 0.8
// Yol, künyedeki mottonun bittiği yerden başlar; ölçülemezse bu yedek nokta
const START: [number, number] = [0.3, 0.62]
const END: [number, number] = [1.04, 0.14]
const CARD_W = 320

type Kind = 'app' | 'web' | 'studio'
const KIND_LABEL: Record<Kind, string> = { app: 'uygulama', web: 'web', studio: 'oyun stüdyosu' }


/** Noktalardan geçen yumuşak eğri (Catmull-Rom → Bezier) */
function smoothPath(pts: [number, number][]) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}

// Yolun çizilme animasyonu (tailwind "dash": 2.6s, cubic-bezier(0.6,0,0.2,1), 250ms gecikme)
const DRAW_MS = 2600
const DRAW_DELAY = 250
/** Çizim ilerlemesi f'ye (0–1) ne zaman ulaşır? cubic-bezier(0.6,0,0.2,1) tersinden */
function drawTime(f: number) {
  const bez = (s: number, a: number, b: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3
  let lo = 0
  let hi = 1
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2
    if (bez(mid, 0, 1) < f) lo = mid
    else hi = mid
  }
  return DRAW_DELAY + DRAW_MS * bez((lo + hi) / 2, 0.6, 0.2)
}

const STAGE_LABEL = { live: 'yayında', soon: 'yakında' } as const

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

function Pill({ link, small = false }: { link: ProjectLink; small?: boolean }) {
  const size = small ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-[13px]'
  const style =
    link.kind === 'store'
      ? 'bg-gray-900 text-white hover:bg-gray-700'
      : 'border border-gray-300 text-gray-700 hover:border-gray-900 hover:text-gray-900'
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-colors ${size} ${style}`}
    >
      <span aria-hidden>{link.kind === 'store' ? '↓' : '↗'}</span>
      {link.label}
    </a>
  )
}

const dot: Record<ProjectItem['status'], string> = {
  live: 'bg-gray-900',
  test: 'bg-gray-500',
  soon: 'bg-gray-300',
  dev: 'bg-gray-300',
}

export default function RouteMap() {
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [active, setActive] = useState<number | null>(null)
  const [cardH, setCardH] = useState(240)
  const [reduce, setReduce] = useState(false)
  const [explored, setExplored] = useState(false) // ilk durak açılınca ipucu kaybolur
  const cardRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([])
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([])
  const startRef = useRef<HTMLSpanElement>(null)
  const [startPt, setStartPt] = useState<[number, number] | null>(null)
  const [exitX, setExitX] = useState(0) // künyenin sağ kenarı
  const kunyeRef = useRef<HTMLDivElement>(null)
  const [labelW, setLabelW] = useState<number[]>([])
  const [knock, setKnock] = useState<{ x: number; y: number; w: number; h: number }[]>([])
  const svgRef = useRef<SVGSVGElement>(null)

  // Ekran boyutu + sayfa kaydırmasını kapat (harita tek ekran)
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    onResize()
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    window.addEventListener('resize', onResize)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('resize', onResize)
      document.documentElement.style.overflow = prev
    }
  }, [])

  const close = () => {
    if (active === null) return
    const i = active
    setActive(null)
    pinRefs.current[i]?.focus({ preventScroll: true })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useLayoutEffect(() => {
    if (active !== null && cardRef.current) setCardH(cardRef.current.offsetHeight)
    if (active !== null) setExplored(true)
  }, [active, size])

  // Etiket genişlikleri: kart etiketin üstüne binmesin
  useLayoutEffect(() => {
    if (!size.w) return
    setLabelW(labelRefs.current.map((el) => el?.offsetWidth ?? 160))
    // künye dikey ortalı ve giriş animasyonu kaydırıyor; son hâlini ölçmek için biraz bekle
    const measure = () => {
      const r = startRef.current?.getBoundingClientRect()
      if (r && r.width + r.height > 0) setStartPt([r.right + 10, r.top + r.height * 0.55])
      const k = kunyeRef.current?.getBoundingClientRect()
      if (k) setExitX(k.right + 36)
      const sv = svgRef.current?.getBoundingClientRect()
      if (sv)
        setKnock(
          labelRefs.current.map((el) => {
            const r = el?.getBoundingClientRect()
            return r ? { x: r.left - sv.left - 7, y: r.top - sv.top - 5, w: r.width + 14, h: r.height + 10 } : { x: 0, y: 0, w: 0, h: 0 }
          }),
        )
    }
    measure()
    const t = window.setTimeout(measure, 1100)
    const t2 = window.setTimeout(measure, 4300) // etiket animasyonları bittikten sonra
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(t2)
    }
  }, [size])

  const { w, h } = size
  // 1200 px altı: dikey düzen (künye üstte, yol aşağı iner, sayfa kayar)
  const compact = w > 0 && w < 1200
  const mobile = compact
  const ROW = 104
  const TOP = 56
  const mapH = compact ? TOP + projects.length * ROW + 24 : h

  const pts = useMemo(
    () =>
      compact
        ? projects.map((_, i) => [i % 2 ? 76 : 40, TOP + i * ROW] as [number, number])
        : STOPS.slice(0, projects.length).map(([x, y]) => [x * w, y * h] as [number, number]),
    [w, h, compact],
  )
  const routePts = useMemo<[number, number][]>(
    () =>
      !w
        ? []
        : compact
        ? [[58, 0], ...pts, [52, mapH]]
        : [
            ...(startPt
              ? ([startPt, [Math.max(exitX, startPt[0] + 60), startPt[1] + 6]] as [number, number][])
              : [[START[0] * w, START[1] * h] as [number, number]]),
            ...pts,
            [END[0] * w, END[1] * h],
          ],
    [pts, w, h, startPt, exitX, compact, mapH],
  )
  const route = useMemo(() => (routePts.length ? smoothPath(routePts) : ''), [routePts])
  // Her durak, yolun çizimi ona vardığı anda belirir (yay uzunluğu ≈ kiriş uzunluğu)
  const arrive = useMemo(() => {
    if (!routePts.length) return projects.map((_, i) => 700 + i * 260)
    const cum = [0]
    for (let i = 1; i < routePts.length; i++)
      cum.push(cum[i - 1] + Math.hypot(routePts[i][0] - routePts[i - 1][0], routePts[i][1] - routePts[i - 1][1]))
    const total = cum[cum.length - 1]
    const first = routePts.length - 1 - projects.length // ilk durağın routePts içindeki sırası
    return projects.map((_, i) => drawTime(cum[first + i] / total))
  }, [routePts])
  const walkBegin = (DRAW_DELAY + DRAW_MS + 150) / 1000

  // Kartın yeri: durağın haritanın ortasına bakan tarafında, ekrandan taşmadan
  let card = { left: 0, top: 0, lx1: 0, ly: 0, lx2: 0 }
  if (active !== null && w && !compact) {
    const [px, py] = pts[active]
    const labelRight = STOPS[active][0] < FLIP_X
    const lw = labelRight ? labelW[active] ?? 160 : 0 // sağ kenardaki durakta etiket noktanın altında
    const edge = 20 + lw // etiketin durağa göre uzak ucu
    // Önce etiketin ötesine dene; sığmazsa durağın öbür yanına, durağa yakın aç
    // Kart künyenin alanına hiç girmez
    const minLeft = Math.max(16, exitX - 12)
    const beyond = labelRight ? px + edge + 40 : px - edge - 40 - CARD_W
    const fits = beyond >= minLeft && beyond + CARD_W <= w - 16
    const leftSide = px - 40 - CARD_W
    const toRight = fits ? labelRight : leftSide < minLeft ? true : !labelRight
    const raw = fits ? beyond : toRight ? px + 40 : leftSide
    const left = clamp(raw, minLeft, w - CARD_W - 16)
    const top = clamp(py - 70, 84, h - cardH - 28)
    const startOff = fits ? edge + 10 : 14
    card = {
      left,
      top,
      lx1: toRight ? px + startOff : px - startOff,
      lx2: toRight ? left : left + CARD_W,
      ly: clamp(py, top + 24, top + cardH - 24),
    }
  }

  const p = active !== null ? projects[active] : null
  const groups = p?.items ? Array.from(new Set(p.items.map((it) => it.group))) : []

  return (
    <div
      className={`fixed inset-0 z-[70] bg-white text-gray-900 ${compact ? 'overflow-y-auto overscroll-contain' : 'overflow-hidden'}`}
    >
      <ContourBackground
        anchor={active !== null && w && !compact ? { x: pts[active][0], y: pts[active][1] } : null}
      />

      {/* Boş yere tıklayınca kart kapanır */}
      <div aria-hidden className="absolute inset-0" onClick={close} />


      {/* Künye: isim, motto ve lejant tek blokta; yol mottonun bittiği yerden başlar */}
      <aside
        className={
          compact
            ? 'relative mx-auto max-w-xl px-6 pb-2 pt-10'
            : 'pointer-events-none absolute inset-y-0 left-6 flex items-center md:left-12'
        }
      >
        <div
          ref={kunyeRef}
          className={`pointer-events-auto ${compact ? 'w-full' : 'w-[330px] 2xl:[zoom:1.2]'}`}
        >
          <h1 className="animate-rise text-3xl font-medium leading-none tracking-tight motion-reduce:animate-none md:text-[42px]">
            Tuna Taşmaz
          </h1>
          <p
            className="mt-3 animate-rise text-sm text-gray-600 motion-reduce:animate-none md:text-base"
            style={{ animationDelay: '90ms' }}
          >
            Girişimci
          </p>

          <div className={`transition-opacity duration-500 ${active !== null ? 'opacity-25' : 'opacity-100'}`}>
            <div
              className="my-6 h-px w-10 origin-left animate-draw bg-gray-900 motion-reduce:animate-none"
              style={{ animationDelay: '180ms' }}
            />
            <div className="hidden space-y-2 text-[13px] leading-snug text-gray-500 md:block">
              <p className="animate-rise motion-reduce:animate-none" style={{ animationDelay: '240ms' }}>
                Öncelikle kaybetmeyi göze alarak bir yola çıkmalısın. Bir şeyleri denemden, hayat içinde
                yoğrulmadan o yolu yürüyemezsin. Kısaca
              </p>
              <p className="animate-rise text-gray-700 motion-reduce:animate-none" style={{ animationDelay: '320ms' }}>
                Hiç bir şeye bedel ödemeden, acı çekmeden erişemezsin.</p>
              <p className="animate-rise text-gray-700 motion-reduce:animate-none" style={{ animationDelay: '400ms' }}>
                Çok çalışmak yetmez. Ama çalışmalısın ve yolda kalmalısın.</p>
            </div>
            <p
              className="mt-3 animate-rise text-base italic leading-snug text-gray-900 motion-reduce:animate-none md:text-lg"
              style={{ animationDelay: '500ms' }}
            >
              “Ben hala bir yoldayım ve yürümeye devam ediyorum.”
              <span ref={startRef} aria-hidden className="inline-block h-[1em] w-0 align-middle" />
            </p>

            <div
              className="mt-7 animate-rise border-t border-gray-200 pt-3 motion-reduce:animate-none"
              style={{ animationDelay: '620ms' }}
            >
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">ayrıca</div>
              <ul className="space-y-1 text-[15px]">
                <li>
                  <Link href="/kitap-tavsiyeleri" className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                    kitap tavsiyeleri
                    <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                  </Link>
                </li>
                <li>
                  <Link href="/siir-kitabi" className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                    şiir kitabı <span className="text-gray-400">· 2015</span>
                    <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                  </Link>
                </li>
                <li>
                  <a href="mailto:tuna@izlabs.net" className="group inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
                    iletişim <span className="text-gray-400">· tuna@izlabs.net</span>
                    <span className="text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-900">→</span>
                  </a>
                </li>
              </ul>
              <div className="mt-3 flex gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-gray-400">
                {[
                  ['instagram', 'https://instagram.com/tunatasmaz'],
                  ['x', 'https://twitter.com/tunatasmaz'],
                  ['linkedin', 'https://linkedin.com/in/tunatasmaz'],
                  ['unsplash', 'https://unsplash.com/@tunatasmaz'],
                ].map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="hover:text-gray-900">
                    {label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Harita: masaüstünde tam ekran katman, dar ekranda künyenin altında akan bölüm */}
      <div
        className={compact ? 'relative mx-auto max-w-xl px-2' : 'pointer-events-none absolute inset-0'}
        style={compact ? { height: mapH } : undefined}
      >
      {/* Yol */}
      {w > 0 && (
        <svg
          ref={svgRef}
          className="pointer-events-none absolute inset-0 overflow-visible"
          width={compact ? '100%' : w}
          height={mapH}
          aria-hidden
        >
          <defs>
            {/* Etiketlerin altı: yol ve yürüyen nokta yazının üstünden geçmez (harita etiketi gibi) */}
            <mask id="route-knock" maskUnits="userSpaceOnUse" x={-200} y={-200} width={w + 400} height={mapH + 400}>
              <rect x={-200} y={-200} width={w + 400} height={mapH + 400} fill="white" />
              {knock.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={8} fill="black" />
              ))}
            </mask>
            <mask id="route-reveal" maskUnits="userSpaceOnUse" x={-200} y={-200} width={w + 400} height={mapH + 400}>
              <path
                d={route}
                fill="none"
                stroke="white"
                strokeWidth={8}
                pathLength={1}
                strokeDasharray="1"
                className="animate-dash motion-reduce:animate-none"
                style={{ animationDelay: '250ms' }}
              />
            </mask>
          </defs>
          <g mask="url(#route-knock)">
            <path
              d={route}
              fill="none"
              stroke="#111"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeDasharray="0.5 7"
              mask="url(#route-reveal)"
            />
          </g>
          {!reduce && (
            <g mask="url(#route-knock)">
              <circle r={10} fill="#111" opacity={0.08}>
                <animateMotion dur="34s" repeatCount="indefinite" path={route} begin={`${walkBegin}s`} />
              </circle>
              {/* arkasında sönen iz */}
              {[
                [0.35, 2.4, 0.35],
                [0.7, 1.8, 0.18],
              ].map(([lag, r, o]) => (
                <circle key={lag} r={r} fill="#111" opacity={o}>
                  <animateMotion dur="34s" repeatCount="indefinite" path={route} begin={`${walkBegin + lag}s`} />
                </circle>
              ))}
              <circle r={3.2} fill="#111">
                <animateMotion dur="34s" repeatCount="indefinite" path={route} begin={`${walkBegin}s`} />
              </circle>
            </g>
          )}

          {/* Durak ile kartı bağlayan işaret çizgisi */}
          {active !== null && !mobile && (
            <g key={active}>
              <line
                x1={card.lx1}
                y1={pts[active][1]}
                x2={card.lx2}
                y2={card.ly}
                stroke="#111"
                strokeWidth={1}
                pathLength={1}
                strokeDasharray="1"
                className="animate-dash"
                style={{ animationDuration: '0.5s' }}
              />
              <circle cx={card.lx2} cy={card.ly} r={2.5} fill="#111" />
            </g>
          )}
        </svg>
      )}

      {/* Duraklar */}
      {w > 0 &&
        projects.map((proj, i) => {
          const [x, y] = pts[i]
          const isActive = active === i
          const dim = active !== null && !isActive
          const labelLeft = !compact && STOPS[i][0] >= FLIP_X
          // Tepe duraklarında yol iki yandan aşağı iner; etiket biraz yukarıda dursun
          const peak =
            !compact && i > 0 && i < STOPS.length - 1 && STOPS[i][1] < STOPS[i - 1][1] && STOPS[i][1] < STOPS[i + 1][1]
          return (
            <button
              key={proj.name}
              ref={(el) => {
                pinRefs.current[i] = el
              }}
              type="button"
              aria-label={`${proj.name}: ${proj.tagline}`}
              aria-expanded={isActive}
              onClick={() => (isActive ? close() : setActive(i))}
              className="group pointer-events-auto absolute z-10 -ml-3 -mt-3 outline-none"
              style={{ left: x, top: y }}
            >
              {/* nokta + halka */}
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span
                  className={`absolute inset-0 rounded-full border transition-all duration-500 ${
                    isActive
                      ? 'scale-100 border-gray-900'
                      : 'scale-50 border-gray-900/0 group-hover:scale-100 group-hover:border-gray-900/40 group-focus-visible:scale-100 group-focus-visible:border-gray-900'
                  }`}
                />
                {i === 0 && !explored && !reduce && (
                  <span
                    aria-hidden
                    className="absolute inset-0 animate-ping rounded-full border border-gray-900"
                    style={{ animationDelay: `${arrive[arrive.length - 1] + 700}ms`, animationDuration: '1.8s' }}
                  />
                )}
                {!reduce && (
                  <span
                    aria-hidden
                    className="absolute inset-0 animate-ripple rounded-full border border-gray-900 opacity-0"
                    style={{ animationDelay: `${arrive[i]}ms` }}
                  />
                )}
                <span
                  className={`h-2.5 w-2.5 animate-pop rounded-full transition-colors duration-300 motion-reduce:animate-none ${
                    dim ? 'bg-gray-300' : 'bg-gray-900'
                  }`}
                  style={{ animationDelay: `${arrive[i]}ms` }}
                />
              </span>

              {i === 0 && (
                <span
                  aria-hidden
                  className={`pointer-events-none absolute top-full whitespace-nowrap font-mono ${compact ? 'left-8 mt-7' : 'left-1/2 mt-12 -translate-x-1/2'} text-[10px] uppercase tracking-[0.2em] text-gray-400 transition-opacity duration-500 ${
                    explored ? 'opacity-0' : 'animate-rise motion-reduce:animate-none'
                  }`}
                  style={{ animationDelay: `${arrive[arrive.length - 1] + 700}ms` }}
                >
                  ↑ bir durağa dokun
                </span>
              )}

              {/* üzerine gelince: ürünün kendisinden küçük bir polaroid */}
              <span
                aria-hidden
                className={`pointer-events-none absolute bottom-9 left-1/2 w-36 origin-bottom ${compact ? 'hidden' : ''} -translate-x-1/2 rotate-[-3deg] bg-white p-1 pb-1.5 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.25)] ring-1 ring-black/5 transition-all duration-300 ${
                  active === null
                    ? 'scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100'
                    : 'scale-75 opacity-0'
                }`}
              >
                <Image src={proj.shot} alt="" width={288} height={162} className="block aspect-video w-full object-cover" />
                <span className="mt-1 block text-center font-mono text-[8px] uppercase tracking-[0.18em] text-gray-400">
                  {KIND_LABEL[proj.type]}
                </span>
              </span>

              {/* etiket */}
              <span
                ref={(el) => {
                  labelRefs.current[i] = el
                }}
                className={`absolute flex items-center gap-3 whitespace-nowrap transition-opacity duration-500 ${
                  labelLeft ? 'left-1/2 top-9 -translate-x-1/2 text-left' : `left-8 top-1/2 text-left ${peak ? '-translate-y-[80%]' : '-translate-y-1/2'}`
                } ${dim ? 'opacity-25' : 'opacity-100'}`}
              >
                <span
                  className="flex animate-slide items-center gap-3 motion-reduce:animate-none"
                  style={{ animationDelay: `${arrive[i] + 120}ms` }}
                >
                <Image
                  src={proj.logo}
                  alt=""
                  width={48}
                  height={48}
                  className={`h-9 w-9 rounded-lg object-contain transition-all duration-500 md:h-12 md:w-12 ${
                    isActive ? 'grayscale-0' : 'grayscale group-hover:grayscale-0'
                  }`}
                />
                <span>
                  <span className="block text-lg font-medium leading-none tracking-tight transition-transform duration-300 group-hover:translate-x-0.5 md:text-[28px]">
                    {proj.name}
                  </span>
                  <span
                    className={`mt-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400 transition-colors group-hover:text-gray-900 ${
                      ''
                    }`}
                  >
                    {proj.domain}
                    {proj.stage === 'soon' && (
                      <>
                        <span className="text-gray-300">·</span>
                        <span className="flex items-center gap-1 text-gray-400">
                          <span className="h-1.5 w-1.5 rounded-full border border-gray-400" />
                          {STAGE_LABEL.soon}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                </span>
              </span>
            </button>
          )
        })}

      </div>

      {compact && (
        <p className="mx-auto max-w-xl px-6 pb-10 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gray-400">
          yol devam ediyor ↓
        </p>
      )}

      {/* Dar ekranda kart alttan açılır; arkası hafif kararır */}
      {compact && p && (
        <div aria-hidden className="fixed inset-0 z-[15] bg-black/15 backdrop-blur-[1px]" onClick={close} />
      )}

      {/* Kart */}
      {p && w > 0 && (
        <div
          key={active}
          ref={cardRef}
          role="dialog"
          aria-label={`${p.name} ayrıntıları`}
          className={`z-20 border border-gray-900 bg-white/95 p-5 shadow-[6px_6px_0_0_rgba(17,17,17,0.08)] backdrop-blur-sm motion-reduce:animate-none ${
            mobile ? 'animate-sheet' : 'animate-card'
          } ${
            mobile ? 'fixed inset-x-3 bottom-3 mx-auto max-h-[78vh] max-w-md overflow-y-auto' : 'absolute'
          }`}
          style={
            mobile
              ? undefined
              : {
                  left: card.left,
                  top: card.top,
                  width: CARD_W,
                  // kart, durağa bakan kenarından büyür
                  transformOrigin: `${card.lx2 <= card.left + 1 ? 'left' : 'right'} ${card.ly - card.top}px`,
                  animationDelay: '120ms',
                }
          }
        >
          {!p.items && (
            <div className="-mx-5 -mt-5 mb-4 overflow-hidden border-b border-gray-900 bg-gray-100">
              <Image
                src={p.shot}
                alt={`${p.name} ekranı`}
                width={640}
                height={360}
                className="block aspect-video w-full animate-rise object-cover motion-reduce:animate-none"
                style={{ animationDuration: '0.7s' }}
              />
            </div>
          )}
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Image src={p.logo} alt="" width={36} height={36} className="h-9 w-9 rounded-lg object-contain" />
              <div>
                <div className="text-xl font-medium leading-none tracking-tight">{p.name}</div>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400 hover:text-gray-900"
                >
                  {p.domain} ↗
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Kartı kapat"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-300 text-xs text-gray-500 transition-colors hover:border-gray-900 hover:bg-gray-900 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="rounded-full bg-gray-900 px-2 py-0.5 text-white">{p.role}</span>
            <span className={`flex items-center gap-1 ${p.stage === 'live' ? 'text-gray-900' : 'text-gray-400'}`}>
              <span
                className={`h-1.5 w-1.5 rounded-full ${p.stage === 'live' ? 'bg-gray-900' : 'border border-gray-400'}`}
              />
              {STAGE_LABEL[p.stage]}
            </span>
          </div>
          <p className="text-[15px] italic leading-snug text-gray-700">{p.tagline}</p>

          {p.items ? (
            <div className="mt-4 space-y-3">
              {groups.map((g) => (
                <div key={g}>
                  <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">{g}</div>
                  <ul className="space-y-1.5">
                    {p.items!
                      .filter((it) => it.group === g)
                      .map((it) => (
                        <li key={it.name} className="flex items-start gap-2.5">
                          <Image
                            src={it.image}
                            alt=""
                            width={28}
                            height={28}
                            className="mt-0.5 h-7 w-7 shrink-0 rounded-md object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium leading-tight">{it.name}</span>
                            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-gray-400">
                              <span className={`h-1 w-1 rounded-full ${dot[it.status]}`} />
                              {it.statusLabel}
                            </span>
                            {it.links.length > 1 && (
                              <span className="mt-1 flex gap-1">
                                {it.links.map((l) => (
                                  <Pill key={l.label} link={l} small />
                                ))}
                              </span>
                            )}
                          </span>
                          {it.links.length === 1 && <Pill link={it.links[0]} small />}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <>
              {p.desc && <p className="mt-2 text-[13px] leading-relaxed text-gray-500">{p.desc}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {p.links.map((l) => (
                  <Pill key={l.label} link={l} />
                ))}
              </div>
            </>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400">
            <button
              type="button"
              onClick={() => setActive((active! - 1 + projects.length) % projects.length)}
              className="hover:text-gray-900"
            >
              ← önceki durak
            </button>
            <button
              type="button"
              onClick={() => setActive((active! + 1) % projects.length)}
              className="hover:text-gray-900"
            >
              sonraki durak →
            </button>
          </div>
        </div>
      )}

      {/* Sağ alt: yol ekranın dışına devam ediyor */}
      {!compact && (
        <div
          className="absolute bottom-8 right-10 animate-rise font-mono text-[10px] uppercase tracking-[0.18em] text-gray-400 motion-reduce:animate-none"
          style={{ animationDelay: '500ms' }}
        >
          yol devam ediyor ↗
        </div>
      )}
    </div>
  )
}
