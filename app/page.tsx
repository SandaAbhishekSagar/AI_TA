// Root page - redirects to dashboard if authenticated, otherwise to sign in
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/auth/signin");
  }
}
