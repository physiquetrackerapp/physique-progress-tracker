import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../(auth)/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
        <Link href="/dashboard" className="font-semibold tracking-tight">
          Physique Tracker
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <Link href="/check-in/new" className="hover:underline">
            New check-in
          </Link>
          <Link href="/compare" className="hover:underline">
            Compare
          </Link>
          <Link href="/progress-card" className="hover:underline">
            Share
          </Link>
          <Link href="/settings/billing" className="hover:underline">
            Billing
          </Link>
          <form action={signOut}>
            <button type="submit" className="text-neutral-500 hover:underline">
              Log out
            </button>
          </form>
        </nav>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
