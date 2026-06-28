"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ContentStatus } from "@/lib/api/types";

const STATUSES: ContentStatus[] = ["PUBLISHED", "DRAFT", "ARCHIVED"];

const LABEL: Record<ContentStatus, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

/**
 * Inline status control for admin tables. Switching to "Draft" unpublishes an
 * article without deleting it (deletion is a separate action).
 */
export function ArticleStatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: ContentStatus;
  onChange: (status: ContentStatus) => void;
  disabled?: boolean;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as ContentStatus)} disabled={disabled}>
      <SelectTrigger className="h-8 w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            {LABEL[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
