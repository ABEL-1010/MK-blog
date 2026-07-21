import { axiosInstance } from "@/lib/axios";

/** Upload an image file to storage; returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await axiosInstance.post<{ url: string }>("/v1/uploads", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.url;
}
