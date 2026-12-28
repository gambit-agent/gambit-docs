import { notFound } from "next/navigation"

import { docMetadata, DocPageView } from "@/components/doc-page"
import { allDocs } from "@/lib/docs"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return allDocs.filter((page) => page.slug).map(({ slug }) => ({ slug }))
}

async function pageOf({ params }: Props) {
  const { slug } = await params
  return allDocs.find((page) => page.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  return docMetadata(await pageOf(props))
}

export default async function Page(props: Props) {
  return <DocPageView page={await pageOf(props)} />
}
