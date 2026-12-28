import { docMetadata, DocPageView } from "@/components/doc-page"
import { overview } from "@/lib/docs"

export const metadata = docMetadata(overview)

export default function Page() {
  return <DocPageView page={overview} />
}
