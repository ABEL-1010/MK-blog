import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-12">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Link
          href="/"
          className="text-center text-lg font-semibold tracking-tight text-foreground"
        >
          MK-blog
        </Link>
        {children}
      </div>
    </main>
  );
}
