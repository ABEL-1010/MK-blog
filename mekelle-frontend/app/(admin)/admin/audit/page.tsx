"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuditLogs } from "@/hooks/use-audit-logs";
import type { AuditAction } from "@/lib/api/audit-logs";
import { timeAgo } from "@/lib/format";

const ACTION_META: Record<
  AuditAction,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  SIGN_IN: { label: "Sign in", variant: "secondary" },
  SIGN_OUT: { label: "Sign out", variant: "outline" },
  ROLE_CHANGED: { label: "Role changed", variant: "default" },
  ARTICLE_PUBLISHED: { label: "Article published", variant: "default" },
};

const ACTIONS = Object.keys(ACTION_META) as AuditAction[];

export default function AdminAuditPage() {
  const [filter, setFilter] = useState<AuditAction | "all">("all");
  const { data: logs = [], isLoading } = useAuditLogs(filter === "all" ? undefined : filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit log</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign-ins, sign-outs, role changes and publishes over time.
          </p>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as AuditAction | "all")}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All events</SelectItem>
            {ACTIONS.map((action) => (
              <SelectItem key={action} value={action}>
                {ACTION_META[action].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Detail</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No events yet.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <Badge variant={ACTION_META[log.action].variant}>
                      {ACTION_META[log.action].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{log.actorName ?? "—"}</TableCell>
                  <TableCell className="max-w-xs">
                    <span className="line-clamp-1 text-sm text-muted-foreground">
                      {log.detail ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{log.ip ?? "—"}</TableCell>
                  <TableCell
                    className="whitespace-nowrap text-xs text-muted-foreground"
                    title={new Date(log.createdAt).toLocaleString()}
                  >
                    {timeAgo(log.createdAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
