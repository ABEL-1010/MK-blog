import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteUser, getUser, listUsers, updateUser } from "@/lib/api/admin-users";
import type { UpdateUserInput } from "@/lib/api/types";

const userKeys = {
  all: ["admin", "users"] as const,
  byId: (id: string) => ["admin", "users", id] as const,
};

export function useUsers(enabled = true) {
  return useQuery({ queryKey: userKeys.all, queryFn: listUsers, enabled });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.byId(id),
    queryFn: () => getUser(id),
    enabled: Boolean(id),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) =>
      updateUser(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
  });
}
