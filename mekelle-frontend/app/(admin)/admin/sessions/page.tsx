"use client";

import { useState } from "react";
import { Monitor } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Paginator } from "@/components/common/paginator";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRevokeSession, useSessions } from "@/hooks/use-admin-sessions";
import { formatDate, timeAgo } from "@/lib/format";

function roleVariant(role: string): "default" | "secondary" | "outline" {
  if (role.includes("ADMIN")) return "default";
  if (role.includes("WRITER")) return "secondary";
  return "outline";
}

/** Turn a raw user-agent into a short "Browser · OS" label. */
function deviceLabel(ua: string | null): string {
  if (!ua) return "Unknown device";
  const browser = /Edg/.test(ua)
    ? "Edge"
    : /OPR|Opera/.test(ua)
      ? "Opera"
      : /Chrome/.test(ua)
        ? "Chrome"
        : /Firefox/.test(ua)
          ? "Firefox"
          : /Safari/.test(ua)
            ? "Safari"
            : "Browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iOS/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown OS";
  return `${browser} · ${os}`;
}

export default function AdminSessionsPage() {
  const { data: sessions = [], isLoading } = useSessions();
  const revoke = useRevokeSession();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const pageCount = Math.max(1, Math.ceil(sessions.length / pageSize));
  const paged = sessions.slice((page - 1) * pageSize, page * pageSize);

  async function onRevoke(id: string) {
    try {
      await revoke.mutateAsync(id);
      toast.success("Session revoked");
    } catch {
      toast.error("Couldn't revoke the session.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Sessions</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Active logins — user, IP address, device and expiry. Revoke to sign a session out.
      </p>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>IP address</TableHead>
              <TableHead>Device</TableHead>
              <TableHead>Signed in</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No active sessions.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((session) => (
                <TableRow key={session.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{session.user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {session.user.email}
                        </p>
                      </div>
                      <Badge variant={roleVariant(session.user.role)}>{session.user.role}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {session.ipAddress ?? "—"}
                  </TableCell>
                  <TableCell>
                    <span
                      className="flex items-center gap-1.5 text-sm text-muted-foreground"
                      title={session.userAgent ?? undefined}
                    >
                      <Monitor className="size-3.5 shrink-0" />
                      {deviceLabel(session.userAgent)}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {timeAgo(session.createdAt)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDate(session.expiresAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <ConfirmDelete
                        title="Revoke session?"
                        description={`Sign out ${session.user.name}'s session on ${deviceLabel(session.userAgent)}?`}
                        onConfirm={() => onRevoke(session.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && sessions.length > 0 && (
        <Paginator
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
