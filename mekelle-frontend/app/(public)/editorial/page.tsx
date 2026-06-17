import { redirect } from "next/navigation";

// The Editorial section now lives as a filter on the Articles browse page.
export default function EditorialPage() {
  redirect("/articles?type=editorial");
}
