
import Image from "next/image"
import Link from "next/link"

export function Logo() {
  return (
    <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
      <Image
        src="/logo.webp"
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 rounded-md object-contain"
        priority
      />
      <span className="min-w-0 truncate font-semibold">PTGR</span>
    </Link>
  )
}
