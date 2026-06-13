"use client";

import { toast } from "sonner";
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
import { useUpdateUser, useUsers } from "@/hooks/use-admin-users";
import type { Role } from "@/lib/api/types";

const ROLES: Role[] = ["ADMIN", "WRITER", "PUBLIC"];

const ROLE_HINT: Record<Role, string> = {
  ADMIN: "Full access to the admin console.",
  WRITER: "Can publish articles and reviews.",
  PUBLIC: "Can read and save articles.",
};

export default function AdminRolesPage() {
  const { data: users = [], isLoading } = useUsers();
  const updateUser = useUpdateUser();

  // Normalize the comma-string role to a single selected value for the dropdown.
  function currentRole(role: string): Role {
    if (role.includes("ADMIN")) return "ADMIN";
    if (role.includes("WRITER")) return "WRITER";
    return "PUBLIC";
  }

  async function setRole(id: string, role: Role) {
    try {
      await updateUser.mutateAsync({ id, input: { role } });
      toast.success(`Role updated to ${role}`);
    } catch {
      toast.error("Couldn't update role.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Roles</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Assign each user a role. Admins manage the console, writers publish, the public reads.
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {ROLES.map((role) => (
          <span key={role}>
            <span className="font-semibold text-foreground">{role}</span> — {ROLE_HINT[role]}
          </span>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-48">Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <Select
                      value={currentRole(user.role)}
                      onValueChange={(value) => setRole(user.id, value as Role)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
