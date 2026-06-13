"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import {
  useArticle,
  useCreateArticle,
  useUpdateArticle,
} from "@/hooks/use-articles";
import { useCategories, useTags } from "@/hooks/use-taxonomy";
import { useSession } from "@/lib/auth-client";
import type { ArticleInput, ContentStatus } from "@/lib/api/types";
import { slugify } from "@/lib/format";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50";

export default function WritePage() {
  return (
    <Suspense fallback={null}>
      <WriteGate />
    </Suspense>
  );
}

function WriteGate() {
  const { data: session, isPending } = useSession();
  // `role` is added by the Better Auth admin plugin server-side; the client's
  // inferred user type doesn't include it, so read it through a cast.
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  const canWrite = role.includes("WRITER") || role.includes("ADMIN");

  if (isPending) {
    return <div className="mx-auto max-w-3xl px-4 py-20" />;
  }

  if (!session?.user) {
    return (
      <CenteredNotice
        title="Sign in to write"
        body="You need a writer account to publish on MK-blog."
        action={{ href: "/auth/sign-in", label: "Sign in" }}
      />
    );
  }

  if (!canWrite) {
    return (
      <CenteredNotice
        title="Writer access required"
        body="Your account doesn't have permission to publish. Ask an admin to grant you the WRITER role."
        action={{ href: "/", label: "Back home" }}
      />
    );
  }

  return <WriteForm />;
}

function WriteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get("edit") ?? "";
  const isEditing = Boolean(editSlug);
  const editorialPreset = searchParams.get("editorial") === "1";

  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role?.includes("ADMIN") ?? false;

  const { data: existing } = useArticle(editSlug);
  const { data: categories = [] } = useCategories();
  const { data: tags = [] } = useTags();
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [status, setStatus] = useState<ContentStatus>("DRAFT");
  const [editorial, setEditorial] = useState(editorialPreset);
  const [content, setContent] = useState("");

  // Prefill when editing an existing article.
  useEffect(() => {
    if (!isEditing || !existing) return;
    setTitle(existing.title);
    setSlug(existing.slug);
    setSlugEdited(true);
    setExcerpt(existing.excerpt ?? "");
    setCoverImage(existing.coverImage ?? "");
    setCategoryId(existing.categoryId ?? "");
    setTagIds(existing.tags.map((tag) => tag.id));
    setStatus(existing.status);
    setEditorial(existing.editorial);
    setContent(existing.content);
  }, [isEditing, existing]);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function toggleTag(id: string) {
    setTagIds((current) =>
      current.includes(id) ? current.filter((t) => t !== id) : [...current, id],
    );
  }

  async function onSubmit(nextStatus: ContentStatus) {
    if (title.trim().length < 2) return toast.error("Add a title (at least 2 characters).");
    if (!slug) return toast.error("Add a slug.");
    if (content.replace(/<[^>]*>/g, "").trim().length < 10) {
      return toast.error("Write a bit more before publishing.");
    }

    const input: ArticleInput = {
      title: title.trim(),
      slug,
      content,
      status: nextStatus,
      excerpt: excerpt.trim() || undefined,
      coverImage: coverImage.trim() || undefined,
      categoryId: categoryId || undefined,
      tagIds: tagIds.length ? tagIds : undefined,
      // Only admins curate the Editorial Weekly.
      editorial: isAdmin ? editorial : undefined,
    };

    try {
      if (isEditing && existing) {
        const updated = await updateArticle.mutateAsync({ id: existing.id, input });
        toast.success("Article updated");
        router.push(`/articles/${updated.slug}`);
      } else {
        const created = await createArticle.mutateAsync(input);
        toast.success(nextStatus === "PUBLISHED" ? "Published!" : "Draft saved");
        router.push(`/articles/${created.slug}`);
      }
    } catch {
      toast.error("Something went wrong. Check the slug isn't already taken.");
    }
  }

  const saving = createArticle.isPending || updateArticle.isPending;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEditing ? "Edit article" : "Write an article"}
        </h1>
        <Link href="/articles" className="text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </Link>
      </div>

      <div className="flex flex-col gap-6">
        <Field label="Title">
          <input
            className={inputClass}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="The Best Films of 2023"
          />
        </Field>

        <Field label="Slug" hint="The URL for this article.">
          <input
            className={inputClass}
            value={slug}
            onChange={(e) => {
              setSlug(slugify(e.target.value));
              setSlugEdited(true);
            }}
            placeholder="the-best-films-of-2023"
          />
        </Field>

        <Field label="Excerpt" hint="A short summary shown in listings.">
          <textarea
            className={inputClass}
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="A look back at the year in cinema."
          />
        </Field>

        <Field label="Cover image URL">
          <input
            className={inputClass}
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="https://…"
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Category">
            <select
              className={inputClass}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">None</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Status">
            <select
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </Field>
        </div>

        {isAdmin && (
          <label className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
            <input
              type="checkbox"
              checked={editorial}
              onChange={(e) => setEditorial(e.target.checked)}
              className="size-4 accent-foreground"
            />
            <span className="text-sm">
              <span className="font-medium text-foreground">Editorial Weekly</span>
              <span className="block text-xs text-muted-foreground">
                Feature this article in the Editorial Weekly section.
              </span>
            </span>
          </label>
        )}

        {tags.length > 0 && (
          <Field label="Tags">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={
                    tagIds.includes(tag.id)
                      ? "rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background"
                      : "rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
                  }
                >
                  #{tag.name}
                </button>
              ))}
            </div>
          </Field>
        )}

        <Field label="Content">
          <RichTextEditor value={content} onChange={setContent} />
        </Field>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
          <Button
            variant="outline"
            className="rounded-full"
            disabled={saving}
            onClick={() => onSubmit("DRAFT")}
          >
            Save draft
          </Button>
          <Button
            className="rounded-full"
            disabled={saving}
            onClick={() => onSubmit("PUBLISHED")}
          >
            {isEditing ? "Update" : "Publish"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {hint && <span className="-mt-1 text-xs text-muted-foreground">{hint}</span>}
      {children}
    </label>
  );
}

function CenteredNotice({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: { href: string; label: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-muted-foreground">{body}</p>
      <Button asChild className="mt-6 rounded-full">
        <Link href={action.href}>{action.label}</Link>
      </Button>
    </div>
  );
}
