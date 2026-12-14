'use client'

import { useEffect, useRef } from 'react'

/**
 * Çok silik, yavaşça kıvrılan topografik harita çizgileri.
 * İmleç yaklaşınca zemin bir tepe gibi kalkar ve çizgiler onun etrafında bükülür.
 */
type Props = {
  /** Verilirse arazi imleç yerine bu noktada (ekran px) yükselir: açık durak gibi */
  anchor?: { x: number; y: number } | null
}

export default function ContourBackground({ anchor = null }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const anchorRef = useRef(anchor)
  anchorRef.current = anchor

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const CELL = 18
    const STEP = 0.42
    const LEVELS: number[] = []
    for (let v = -3.8; v <= 3.8; v += STEP) LEVELS.push(v)

    let w = 0
    let h = 0
    let cols = 0
    let rows = 0
    let field = new Float32Array(0)
    let raf = 0
    let last = 0
    let tx = -9999
    let ty = -9999
    let bx = -9999
    let by = -9999
    let amp = 0
    let ampTarget = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / CELL) + 1
      rows = Math.ceil(h / CELL) + 1
      field = new Float32Array((cols + 1) * (rows + 1))
      if (reduce) render(0)
    }

    const compute = (t: number) => {
      const cx = w * 0.72
      const cy = h * 0.42
      const stride = cols + 1
      for (let j = 0; j <= rows; j++) {
        const y = j * CELL
        for (let i = 0; i <= cols; i++) {
          const x = i * CELL
          let v =
            Math.sin(x * 0.0062 + t * 0.11) +
            Math.sin(y * 0.0081 - t * 0.09) +
            Math.sin((x + y * 0.7) * 0.0043 + t * 0.07) +
            0.7 * Math.sin(Math.hypot(x - cx, y - cy) * 0.009 - t * 0.13)
          if (amp > 0.003) {
            const dx = x - bx
            const dy = y - by
            v += amp * 1.9 * Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150))
          }
          field[j * stride + i] = v
        }
      }
    }

    const render = (t: number) => {
      compute(t)
      ctx.clearRect(0, 0, w, h)
      const stride = cols + 1
      ctx.lineWidth = 1

      LEVELS.forEach((lv, li) => {
        ctx.strokeStyle = li % 3 === 0 ? 'rgba(0,0,0,0.13)' : 'rgba(0,0,0,0.065)'
        ctx.beginPath()
        for (let j = 0; j < rows; j++) {
          const y = j * CELL
          for (let i = 0; i < cols; i++) {
            const x = i * CELL
            const tl = field[j * stride + i]
            const tr = field[j * stride + i + 1]
            const br = field[(j + 1) * stride + i + 1]
            const bl = field[(j + 1) * stride + i]
            const mn = Math.min(tl, tr, br, bl)
            const mx = Math.max(tl, tr, br, bl)
            if (lv < mn || lv > mx) continue

            let c = 0
            if (tl >= lv) c |= 8
            if (tr >= lv) c |= 4
            if (br >= lv) c |= 2
            if (bl >= lv) c |= 1
            if (c === 0 || c === 15) continue

            const Tx = x + (CELL * (lv - tl)) / (tr - tl)
            const Ty = y
            const Rx = x + CELL
            const Ry = y + (CELL * (lv - tr)) / (br - tr)
            const Bx = x + (CELL * (lv - bl)) / (br - bl)
            const By = y + CELL
            const Lx = x
            const Ly = y + (CELL * (lv - tl)) / (bl - tl)

            const seg = (ax: number, ay: number, bx2: number, by2: number) => {
              ctx.moveTo(ax, ay)
              ctx.lineTo(bx2, by2)
            }

            switch (c) {
              case 1:
              case 14:
                seg(Lx, Ly, Bx, By)
                break
              case 2:
              case 13:
                seg(Bx, By, Rx, Ry)
                break
              case 3:
              case 12:
                seg(Lx, Ly, Rx, Ry)
                break
              case 4:
              case 11:
                seg(Tx, Ty, Rx, Ry)
                break
              case 6:
              case 9:
                seg(Tx, Ty, Bx, By)
                break
              case 7:
              case 8:
                seg(Tx, Ty, Lx, Ly)
                break
              case 5: {
                const center = (tl + tr + br + bl) / 4 >= lv
                if (center) {
                  seg(Tx, Ty, Lx, Ly)
                  seg(Bx, By, Rx, Ry)
                } else {
                  seg(Tx, Ty, Rx, Ry)
                  seg(Lx, Ly, Bx, By)
                }
                break
              }
              case 10: {
                const center = (tl + tr + br + bl) / 4 >= lv
                if (center) {
                  seg(Tx, Ty, Rx, Ry)
                  seg(Lx, Ly, Bx, By)
                } else {
                  seg(Tx, Ty, Lx, Ly)
                  seg(Bx, By, Rx, Ry)
                }
                break
              }
            }
          }
        }
        ctx.stroke()
      })
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < 33) return // ~30 fps yeter, sade ve pil dostu
      last = now
      // sabit bir nokta varsa orada yüksel, yoksa imleci yumuşak takip et
      const a = anchorRef.current
      const gx = a ? a.x : tx
      const gy = a ? a.y : ty
      const goal = a ? 1.7 : ampTarget
      if (bx < -9000) {
        bx = gx
        by = gy
      } else {
        bx += (gx - bx) * 0.1
        by += (gy - by) * 0.1
      }
      amp += (goal - amp) * 0.07
      render(now / 1000)
    }

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      ampTarget = 1
    }
    const onLeave = () => {
      ampTarget = 0
    }

    resize()
    window.addEventListener('resize', resize)
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 animate-fadein motion-reduce:animate-none" />
}
