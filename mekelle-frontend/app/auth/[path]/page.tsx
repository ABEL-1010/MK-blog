import { authViewPaths } from "@daveyplate/better-auth-ui/server";

import { MkBlogAuthView } from "@/components/auth/mk-blog-auth-view";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(authViewPaths).map((path) => ({ path }));
}

export default async function AuthPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;

  return <MkBlogAuthView path={path} />;
}
