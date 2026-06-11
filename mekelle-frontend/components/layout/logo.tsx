import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-foreground text-sm font-bold text-background">
        M
      </span>
      <span className="min-w-0 truncate text-lg font-semibold tracking-tight">
        MK-blog
      </span>
    </Link>
  );
}
