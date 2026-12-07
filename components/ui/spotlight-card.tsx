import type { ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

type SpotlightCardProps = ComponentPropsWithoutRef<"article"> & {
  as?: "article" | "div" | "section"
}

export function SpotlightCard({ as: Element = "article", className, ...props }: SpotlightCardProps) {
  return <Element {...props} className={cn("spotlight-card", className)} />
}

// Track one card per page. Nearby card edges can light up from the space between tiles.
export function connectCardSpotlights(root: HTMLElement) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  let active: HTMLElement | null = null
  let pointer: {x: number; y: number} | null = null
  let frame = 0

  const clear = () => {
    if (active) delete active.dataset.spotlightActive
    active = null
  }

  const paint = (x: number, y: number, element: Element | null) => {
    if (!element || !root.contains(element) || motion.matches) {
      clear()
      return
    }
    let card = element.closest<HTMLElement>(".spotlight-card")
    if (!card) {
      const group = element.closest(".cards, .guide-grid, .roi-metrics")
      let nearest = 28
      for (const candidate of Array.from(group?.querySelectorAll<HTMLElement>(".spotlight-card") ?? [])) {
        const { left, right, top, bottom } = candidate.getBoundingClientRect()
        const gap = Math.hypot(
          Math.max(left-x, x-right, 0),
          Math.max(top-y, y-bottom, 0)
        )
        if (gap < nearest) {
          nearest = gap
          card = candidate
        }
      }
    }
    if (active !== card) clear()
    if (!card) return
    const rect = card.getBoundingClientRect()
    card.style.setProperty("--spot-x", `${x-rect.left}px`)
    card.style.setProperty("--spot-y", `${y-rect.top}px`)
    if (!active) card.dataset.spotlightActive = ""
    active = card
  }

  const move = (event: PointerEvent) => {
    if (motion.matches || event.pointerType !== "mouse" || !(event.target instanceof Element)) return
    pointer = {x:event.clientX, y:event.clientY}
    paint(pointer.x, pointer.y, event.target)
  }
  const leave = () => { pointer = null; clear() }
  const scroll = () => {
    if (!pointer || frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (pointer) paint(pointer.x, pointer.y, document.elementFromPoint(pointer.x, pointer.y))
    })
  }
  root.addEventListener("pointermove", move, { passive: true })
  root.addEventListener("pointerleave", leave)
  window.addEventListener("scroll", scroll, { passive: true })
  motion.addEventListener("change", leave)
  return () => {
    leave()
    cancelAnimationFrame(frame)
    root.removeEventListener("pointermove", move)
    root.removeEventListener("pointerleave", leave)
    window.removeEventListener("scroll", scroll)
    motion.removeEventListener("change", leave)
  }
}
