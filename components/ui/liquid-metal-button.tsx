"use client"

import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders"
import { Sparkles } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"

type Appearance = {
  label?: string
  viewMode?: "text" | "icon"
  tone?: "dark" | "light"
}
type NativeButton = React.ComponentPropsWithRef<"button"> & { href?: never }
type NativeLink = React.ComponentPropsWithRef<"a"> & { href: string; disabled?: never }
export type LiquidMetalButtonProps = Appearance & (NativeButton | NativeLink)

const uniforms = {
  u_colorBack: [0, 0, 0, 0],
  u_colorTint: [0.86, 0.86, 0.86, 0.3],
  u_isImage: false,
  u_repetition: 4,
  u_softness: 0.5,
  u_shiftRed: 0,
  u_shiftBlue: 0,
  u_distortion: 0.12,
  u_contour: 0,
  u_angle: 45,
  u_scale: 5,
  u_shape: 1,
  u_fit: 2,
  u_rotation: 0,
  u_offsetX: 0.09,
  u_offsetY: -0.1,
}

export function LiquidMetalButton(props: LiquidMetalButtonProps) {
  const {
    label, viewMode = "text", tone = "dark", className, children, disabled,
    onClick, onPointerEnter, onPointerLeave, onFocus, onBlur,
    ...native
  } = props
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [ripple, setRipple] = React.useState<{ x: number; y: number; key: number }>()
  const rippleKey = React.useRef(0)
  const metal = React.useRef<HTMLSpanElement>(null)
  const shader = React.useRef<ShaderMount | null>(null)
  const active = !disabled && (hovered || focused || Boolean(ripple))

  React.useEffect(() => {
    const host = metal.current
    if (!active || !host || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (typeof WebGL2RenderingContext === "undefined") return
    try {
      const mount = new ShaderMount(host, liquidMetalFragmentShader, uniforms, undefined, 1, 0, 1, 32000)
      shader.current = mount
      host.dataset.metalReady = "true"
      return () => {
        delete host.dataset.metalReady
        mount.dispose()
        shader.current = null
      }
    } catch {
      host.replaceChildren()
    }
  }, [active])

  React.useEffect(() => {
    shader.current?.setSpeed(ripple ? 2.4 : 1)
    if (!ripple) return
    const timeout = window.setTimeout(() => setRipple(undefined),460)
    return () => window.clearTimeout(timeout)
  }, [ripple])

  const enter: React.PointerEventHandler<HTMLElement> | undefined = onPointerEnter
  const leave: React.PointerEventHandler<HTMLElement> | undefined = onPointerLeave
  const focus: React.FocusEventHandler<HTMLElement> | undefined = onFocus
  const blur: React.FocusEventHandler<HTMLElement> | undefined = onBlur
  const click: React.MouseEventHandler<HTMLElement> | undefined = onClick
  const events: React.HTMLAttributes<HTMLElement> = {
    onPointerEnter(event) {
      if (event.pointerType === "mouse") setHovered(true)
      enter?.(event)
    },
    onPointerLeave(event) {
      setHovered(false)
      leave?.(event)
    },
    onFocus(event) {
      setFocused(event.currentTarget.matches(":focus-visible"))
      focus?.(event)
    },
    onBlur(event) {
      setFocused(false)
      blur?.(event)
    },
    onClick(event) {
      if (!disabled && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const box = event.currentTarget.getBoundingClientRect()
        const x = event.detail ? event.clientX-box.left : box.width/2
        const y = event.detail ? event.clientY-box.top : box.height/2
        setRipple({x, y, key:++rippleKey.current})
      }
      click?.(event)
    },
  }
  const classes = cn("liquid-metal", viewMode === "icon" && "liquid-icon", className)
  const contents = <>
    <span className="liquid-shell" aria-hidden="true"><span className="liquid-shader" ref={metal}/></span>
    <span className="liquid-label">{children ?? (viewMode === "icon" ? <Sparkles size={16} aria-hidden="true"/> : label ?? "Get Started")}</span>
    {ripple && <span className="liquid-ripple-mask" aria-hidden="true"><span className="liquid-ripple"
      key={ripple.key} style={{left:ripple.x,top:ripple.y}}/></span>}
  </>
  const ariaLabel = props["aria-label"] ?? (viewMode === "icon" ? label ?? "Get Started" : undefined)
  if (props.href !== undefined) {
    return <a {...native as NativeLink} {...events} className={classes} data-tone={tone} aria-label={ariaLabel}>{contents}</a>
  }
  return <button {...native as NativeButton} {...events} className={classes} data-tone={tone} aria-label={ariaLabel}
    type={props.type ?? "button"} disabled={disabled}>{contents}</button>
}
