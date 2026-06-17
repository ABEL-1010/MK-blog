import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyProfile, updateMyProfile, type UpdateProfileInput } from "@/lib/api/profile";

const profileKeys = { mine: ["profile", "me"] as const };

export function useMyProfile(enabled = true) {
  return useQuery({ queryKey: profileKeys.mine, queryFn: getMyProfile, enabled });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateMyProfile(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKeys.mine }),
  });
}
