import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { LiveFeed } from "@/components/public/live-feed";
import { GamesWidget } from "@/components/public/games-widget";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <SiteHeader />
      <LiveFeed />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
      <GamesWidget />
    </>
  );
}
