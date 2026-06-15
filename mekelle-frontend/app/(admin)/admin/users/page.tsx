"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteUser, useUpdateUser, useUsers } from "@/hooks/use-admin-users";
import { formatDate } from "@/lib/format";

function roleVariant(role: string): "default" | "secondary" | "outline" {
  if (role.includes("ADMIN")) return "default";
  if (role.includes("WRITER")) return "secondary";
  return "outline";
}

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useUsers();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  async function toggleBan(id: string, banned: boolean) {
    try {
      await updateUser.mutateAsync({ id, input: { banned } });
      toast.success(banned ? "User banned" : "User unbanned");
    } catch {
      toast.error("Couldn't update.");
    }
  }

  async function remove(id: string) {
    try {
      await deleteUser.mutateAsync(id);
      toast.success("User deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      <p className="mt-1 text-sm text-muted-foreground">Everyone with an account.</p>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Articles</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-center">Banned</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <Link href={`/admin/users/${user.id}`} className="hover:underline">
                      {user.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={roleVariant(user.role)}>{user.role}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{user.articleCount}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={Boolean(user.banned)}
                      onCheckedChange={(checked) => toggleBan(user.id, checked)}
                      aria-label="Toggle banned"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <ConfirmDelete
                        description={`Delete ${user.name}? This also removes their articles.`}
                        onConfirm={() => remove(user.id)}
                      />
                    </div>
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
