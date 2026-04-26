import { redirect } from "next/navigation";

/** Canonical about content lives at `/about`. */
export default function AboutUsRedirectPage() {
  redirect("/about");
}
