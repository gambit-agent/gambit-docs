import Image from "next/image"

import sizes from "@/content/images.json"

/** A screenshot from the Gambit repository. Opens in full size, since terminal text gets small on a phone. */
export function Shot({
  name,
  alt,
  caption,
}: {
  name: string
  alt: string
  caption?: string
}) {
  const size = (sizes as Record<string, { width: number; height: number }>)[
    name
  ]
  if (!size)
    throw new Error(`${name} is not in content/images.json. Run: bun run sync`)
  const src = `/images/${name.replace(/\.\w+$/, ".webp")}`
  return (
    <figure className="shot">
      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        aria-label={`${alt}. Open the picture in full size`}
      >
        {/* The files are small and lossless already; another pass would blur the text. */}
        <Image
          src={src}
          alt=""
          width={size.width}
          height={size.height}
          unoptimized
        />
      </a>
      <figcaption>{caption ?? alt}</figcaption>
    </figure>
  )
}
