"use client";

import { useTheme } from "next-themes";
import ShinyText from "@/components/ShinyText";
import { useMounted } from "@/hooks/use-mounted";

const HEADING_CLASS =
  "text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl";

/**
 * The hero heading with a theme-aware shine sweep.
 * - Light theme: dark zinc base with a lighter-gray glint.
 * - Dark theme: light zinc base with a white glint.
 * Renders a plain heading until mounted to avoid an SSR/theme flash.
 */
export function HeroHeading({ text }: { text: string }) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();

  if (!mounted) {
    return <h1 className={`${HEADING_CLASS} text-foreground`}>{text}</h1>;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <h1 className={HEADING_CLASS}>
      <ShinyText
        text={text}
        speed={3}
        spread={120}
        direction="left"
        color={isDark ? "#a1a1aa" : "#27272a"}
        shineColor={isDark ? "#ffffff" : "#a1a1aa"}
      />
    </h1>
  );
}
