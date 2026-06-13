"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateTag, useDeleteTag, useTags, useUpdateTag } from "@/hooks/use-taxonomy";
import type { Tag } from "@/lib/api/types";
import { slugify } from "@/lib/format";

export default function AdminTagsPage() {
  const { data: tags = [], isLoading } = useTags();
  const deleteTag = useDeleteTag();
  const [editing, setEditing] = useState<Tag | null>(null);
  const [open, setOpen] = useState(false);

  async function remove(id: string) {
    try {
      await deleteTag.mutateAsync(id);
      toast.success("Tag deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tags</h1>
          <p className="mt-1 text-sm text-muted-foreground">Lightweight labels for articles.</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="size-4" />
          New tag
        </Button>
      </div>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : tags.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  No tags yet.
                </TableCell>
              </TableRow>
            ) : (
              tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell className="font-medium">{tag.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{tag.slug}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => {
                          setEditing(tag);
                          setOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <ConfirmDelete
                        description={`Delete “${tag.name}”?`}
                        onConfirm={() => remove(tag.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TagDialog open={open} onOpenChange={setOpen} tag={editing} />
    </div>
  );
}

function TagDialog({
  open,
  onOpenChange,
  tag,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tag: Tag | null;
}) {
  const createTag = useCreateTag();
  const updateTag = useUpdateTag();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(tag?.name ?? "");
    setSlug(tag?.slug ?? "");
  }, [open, tag]);

  async function onSubmit() {
    if (name.trim().length < 2 || !slug) {
      toast.error("Add a name and slug.");
      return;
    }
    const input = { name: name.trim(), slug };
    try {
      if (tag) {
        await updateTag.mutateAsync({ id: tag.id, input });
        toast.success("Tag updated");
      } else {
        await createTag.mutateAsync(input);
        toast.success("Tag created");
      }
      onOpenChange(false);
    } catch {
      toast.error("Something went wrong. The name or slug may already exist.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tag ? "Edit tag" : "New tag"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tag-name">Name</Label>
            <Input
              id="tag-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!tag) setSlug(slugify(e.target.value));
              }}
              placeholder="Editor's Pick"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tag-slug">Slug</Label>
            <Input
              id="tag-slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="editors-pick"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>{tag ? "Save" : "Create"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
