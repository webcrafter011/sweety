import { useEffect, useRef } from 'react'

// Paint the soft edges once and reuse them at different sizes.
function glow(color: string) {
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = 64
  const ctx = stamp.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, color)
  gradient.addColorStop(0.45, color + '80')
  gradient.addColorStop(1, color + '00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return stamp
}

interface Puff {
  x: number
  y: number
  dx: number
  dy: number
  born: number
  stamp: HTMLCanvasElement
}

export default function CursorTrail() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const surface = canvas.current!
    const ctx = surface.getContext('2d')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const colors = ['#36c6b5', '#4b9dd6', '#497fc6', '#4bb8cd'].map(glow)
    const trail: Puff[] = []
    let frame = 0
    let last: PointerEvent | undefined
    let distance = 0

    function resize() {
      // The diffuse trail needs only one pixel per 4 × 4 CSS pixels.
      surface.width = Math.ceil(innerWidth / 4)
      surface.height = Math.ceil(innerHeight / 4)
      ctx.scale(0.25, 0.25)
    }

    function draw(now: number) {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      while (trail.length && now - trail[0].born >= 1500) trail.shift()
      for (const puff of trail) {
        const age = Math.max(0, now - puff.born) / 1500
        const drift = 1 - Math.exp(-6 * age)
        const radius = 42 + 140 * Math.sqrt(age)
        const x = puff.x + puff.dx * drift
        const y = puff.y + puff.dy * drift
        ctx.globalAlpha = 0.55 * (1 - age) ** 2.5
        ctx.drawImage(puff.stamp, x - radius, y - radius, radius * 2, radius * 2)
      }
      frame = trail.length ? requestAnimationFrame(draw) : 0
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduced.matches) return
      const start = last
      if (!start || event.timeStamp - start.timeStamp > 150) {
        last = event
        return
      }
      const dx = event.clientX - start.clientX
      const dy = event.clientY - start.clientY
      const length = Math.hypot(dx, dy)
      if (length < 8) return
      last = event
      const steps = Math.min(8, Math.ceil(length / 25))
      const speed = Math.min(90 / length, 65 / Math.max(8, event.timeStamp - start.timeStamp))
      for (let i = 1; i <= steps; i++) {
        distance += length / steps
        trail.push({
          x: start.clientX + (dx * i) / steps,
          y: start.clientY + (dy * i) / steps,
          dx: dx * speed,
          dy: dy * speed,
          born: event.timeStamp,
          stamp: colors[Math.floor(distance / 115) % colors.length],
        })
      }
      if (trail.length > 96) trail.splice(0, trail.length - 96)
      if (!frame) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvas} className="cursor-trail" aria-hidden="true" />
}
