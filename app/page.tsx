import { SiteNav } from "@/components/site/site-nav"
import { SiteFooter } from "@/components/site/site-footer"
import { Hero } from "@/components/site/sections/hero"
import { LogoStrip } from "@/components/site/sections/logo-strip"
import { FeaturesBento } from "@/components/site/sections/features-bento"
import { HowItWorks } from "@/components/site/sections/how-it-works"
import { AgentDemo } from "@/components/site/sections/agent-demo"
import { Stats } from "@/components/site/sections/stats"
import { CTA } from "@/components/site/sections/cta"

export default function Page() {
  return (
    <div className="relative min-h-svh">
      <SiteNav />
      <main>
        <Hero />
        <LogoStrip />
        <FeaturesBento />
        <HowItWorks />
        <AgentDemo />
        <Stats />
        <CTA />
      </main>
      <SiteFooter />
    </div>
  )
}
