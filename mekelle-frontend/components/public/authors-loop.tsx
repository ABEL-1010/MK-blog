"use client";

import Link from "next/link";
import LogoLoop, { type LogoItem } from "@/components/LogoLoop";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { useAuthors } from "@/hooks/use-authors";

export function AuthorsLoop() {
  const { data: authors = [] } = useAuthors();

  if (authors.length === 0) return null;

  const logos: LogoItem[] = authors.map((author) => ({
    title: author.name,
    ariaLabel: author.name,
    node: (
      <Link
        href={`/authors/${author.id}`}
        title={author.name}
        className="group/author flex flex-col items-center gap-1.5"
      >
        <AuthorAvatar
          name={author.name}
          image={author.image}
          className="size-10 text-sm ring-2 ring-border transition group-hover/author:ring-primary"
        />
        {/* Name kept in flow (space reserved) and revealed on hover, so it
            never overflows the loop's clipped container. */}
        <span className="whitespace-nowrap text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity duration-200 group-hover/author:opacity-100">
          {author.name}
        </span>
      </Link>
    ),
  }));

  return (
    <div className="mt-6 w-full">
      <Link
        href="/authors"
        className="mb-4 block text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
      >
        See all writers
      </Link>
      <div className="relative h-20 w-full">
        <LogoLoop
          logos={logos}
          speed={30}
          direction="left"
          logoHeight={40}
          gap={20}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          ariaLabel="Our writers"
          className="overflow-hidden!"
        />
      </div>
    </div>
  );
}
