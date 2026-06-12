import { cn } from "@/lib/utils";

/** Avatar that shows the user's image, falling back to their initial. */
export function AuthorAvatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name} className={cn("rounded-full object-cover", className)} />;
  }
  return (
    <span
      className={cn(
        "grid place-items-center rounded-full bg-foreground font-semibold text-background",
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
