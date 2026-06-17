import { axiosInstance } from "@/lib/axios";

export interface Profile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  username: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  twitter: string | null;
  instagram: string | null;
  createdAt: string;
}

export interface UpdateProfileInput {
  name?: string;
  username?: string;
  image?: string;
  headline?: string;
  bio?: string;
  location?: string;
  website?: string;
  twitter?: string;
  instagram?: string;
}

export async function getMyProfile(): Promise<Profile> {
  const { data } = await axiosInstance.get<Profile>("/v1/profile");
  return data;
}

export async function updateMyProfile(input: UpdateProfileInput): Promise<Profile> {
  const { data } = await axiosInstance.patch<Profile>("/v1/profile", input);
  return data;
}
