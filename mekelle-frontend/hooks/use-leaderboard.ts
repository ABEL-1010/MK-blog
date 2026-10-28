import { useQuery } from "@tanstack/react-query";
import { getLeaderboard, getLeaderboardMethodology } from "@/lib/api/leaderboard";

export function useLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: getLeaderboard,
  });
}

/** How the board is ranked. It only changes on deploy, so it is cached for an hour. */
export function useLeaderboardMethodology() {
  return useQuery({
    queryKey: ["leaderboard", "methodology"],
    queryFn: getLeaderboardMethodology,
    staleTime: 60 * 60 * 1000,
  });
}
