"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMyProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useSession } from "@/lib/auth-client";
import type { UpdateProfileInput } from "@/lib/api/profile";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const isAuthed = Boolean(session?.user);
  const { data: profile, isLoading } = useMyProfile(isAuthed);
  const updateProfile = useUpdateProfile();

  const [form, setForm] = useState<UpdateProfileInput>({});

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name ?? "",
      username: profile.username ?? "",
      image: profile.image ?? "",
      headline: profile.headline ?? "",
      bio: profile.bio ?? "",
      location: profile.location ?? "",
      website: profile.website ?? "",
      twitter: profile.twitter ?? "",
      instagram: profile.instagram ?? "",
    });
  }, [profile]);

  function set<K extends keyof UpdateProfileInput>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  if (isPending) {
    return <div className="mx-auto max-w-2xl px-4 py-20" />;
  }

  if (!isAuthed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to edit your profile</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/auth/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  async function onSubmit() {
    // Only send non-empty fields; trim strings.
    const payload: UpdateProfileInput = {};
    for (const [key, value] of Object.entries(form)) {
      const trimmed = (value ?? "").trim();
      if (trimmed) payload[key as keyof UpdateProfileInput] = trimmed;
    }
    try {
      await updateProfile.mutateAsync(payload);
      toast.success("Profile updated");
    } catch (err) {
      // Surface the server's reason (e.g. "That name is already taken").
      const data = (err as { response?: { data?: { message?: string | string[] } } })
        ?.response?.data;
      const msg = Array.isArray(data?.message) ? data?.message[0] : data?.message;
      toast.error(msg || "Couldn't save your changes.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Your profile</h1>
      <p className="mt-1 text-muted-foreground">
        This is how you appear across MK-blog.
      </p>

      <div className="mt-8 flex items-center gap-4">
        <AuthorAvatar
          name={form.name || profile?.name || "?"}
          image={form.image || profile?.image}
          className="size-16 text-xl"
        />
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{profile?.email}</p>
          <p>Joined {profile?.createdAt ? new Date(profile.createdAt).getFullYear() : "—"}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <Field
          label="Display name"
          hint="Your unique handle across MK-blog — letters, numbers, _ and - only (3–30 characters)."
        >
          <Input
            value={form.name ?? ""}
            onChange={(e) => set("name", e.target.value.replace(/[^A-Za-z0-9_-]/g, ""))}
            placeholder="Brave_Cedar_4821"
            maxLength={30}
          />
        </Field>

        <Field label="Username" hint="Your public handle (lowercase, letters/numbers/underscores).">
          <Input
            value={form.username ?? ""}
            onChange={(e) => set("username", e.target.value.toLowerCase())}
            placeholder="mekelle_writer"
          />
        </Field>

        <Field label="Headline" hint="A short line shown under your name.">
          <Input value={form.headline ?? ""} onChange={(e) => set("headline", e.target.value)} placeholder="Writer & film critic" />
        </Field>

        <Field label="Bio" hint="A little about your background and what you write.">
          <Textarea rows={4} value={form.bio ?? ""} onChange={(e) => set("bio", e.target.value)} placeholder="Tell readers who you are…" />
        </Field>

        <Field label="Avatar image URL">
          <Input value={form.image ?? ""} onChange={(e) => set("image", e.target.value)} placeholder="https://…" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location">
            <Input value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} placeholder="Mekelle, Ethiopia" />
          </Field>
          <Field label="Website">
            <Input value={form.website ?? ""} onChange={(e) => set("website", e.target.value)} placeholder="https://example.com" />
          </Field>
          <Field label="Twitter / X">
            <Input value={form.twitter ?? ""} onChange={(e) => set("twitter", e.target.value)} placeholder="handle" />
          </Field>
          <Field label="Instagram">
            <Input value={form.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} placeholder="handle" />
          </Field>
        </div>

        <div className="flex justify-end border-t border-border pt-6">
          <Button
            className="rounded-full"
            onClick={onSubmit}
            disabled={updateProfile.isPending || isLoading}
          >
            {updateProfile.isPending ? "Saving…" : "Save changes"}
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
