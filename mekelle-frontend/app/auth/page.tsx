import { redirect } from "next/navigation";

import { authViewPaths } from "@daveyplate/better-auth-ui/server";

export default function AuthIndexPage() {
  redirect(`/auth/${authViewPaths.SIGN_IN}`);
}
