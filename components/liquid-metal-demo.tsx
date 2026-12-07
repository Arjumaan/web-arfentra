import { LiquidMetalButton } from "@/components/ui/liquid-metal-button"

export default function LiquidMetalButtonDemo() {
  return (
    <div className="flex items-center justify-center gap-8 p-8">
      <LiquidMetalButton label="Get Started" />
      <LiquidMetalButton label="Explore highlights" viewMode="icon" />
    </div>
  )
}
