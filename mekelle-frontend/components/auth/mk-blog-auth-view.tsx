"use client"

import { AuthView, type AuthViewProps } from "@daveyplate/better-auth-ui"

import { cn } from "@/lib/utils"

const authViewClassNames: NonNullable<AuthViewProps["classNames"]> = {
  base: "w-full max-w-none border-0 bg-transparent shadow-none",
  header: " px-0 pt-6",
  title:
    "text-2xl font-semibold leading-tight tracking-normal text-foreground sm:text-3xl",
  description: "max-w-sm text-sm leading-6 text-muted-foreground",
  content: "px-0 pb-0",
  footer: "border-0 bg-transparent px-0 pt-4 pb-0 text-center",
  footerLink:
    "font-medium text-primary underline-offset-4 cursor-pointer hover:underline",
  continueWith: "text-muted-foreground",
  separator: "bg-border",
  form: {
    base: "gap-4",
    button:
      "h-10 rounded-lg text-sm font-semibold shadow-none cursor-pointer hover:bg-muted sm:h-11",
    primaryButton: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondaryButton: "rounded-lg",
    outlineButton: "rounded-lg border-border bg-muted/50 hover:bg-muted",
    providerButton:
      "h-10 w-full rounded-lg border-border bg-muted/50 shadow-none hover:bg-muted sm:h-11",
    input:
      "h-11 rounded-lg border-border bg-muted/50 text-base shadow-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50 md:text-sm",
    label: "text-sm font-medium text-foreground",
    forgotPasswordLink:
      "text-sm font-medium text-primary underline-offset-4 hover:underline",
    error: "text-sm text-destructive",
    checkbox: "rounded-sm border-border",
    otpInput: "rounded-lg border-border",
  },
}

export function MkBlogAuthView({
  className,
  classNames,
  socialLayout = "vertical",
  ...props
}: AuthViewProps) {
  return (
    <AuthView
      className={cn(authViewClassNames.base, className)}
      classNames={{
        ...authViewClassNames,
        ...classNames,
        form: {
          ...authViewClassNames.form,
          ...classNames?.form,
        },
      }}
      socialLayout={socialLayout}
      {...props}
    />
  )
}
