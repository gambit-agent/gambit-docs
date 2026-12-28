import { DocNav } from "@/components/doc-nav"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <div className="docs">
        <DocNav />
        {children}
      </div>
      <SiteFooter />
    </>
  )
}
