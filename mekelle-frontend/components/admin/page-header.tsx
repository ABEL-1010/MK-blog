import * as React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Title block with a soft glow, used at the top of admin pages. */
export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:flex sm:items-center sm:justify-between sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-16 size-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative min-w-0 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ? (
        <div className="relative mt-4 flex flex-wrap items-center gap-2 sm:mt-0">{children}</div>
      ) : null}
    </div>
  );
}
