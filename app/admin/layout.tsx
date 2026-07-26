import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import type { Profile } from "@/lib/types";

export const metadata = { title: "Admin" };

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/campaigns", label: "Campaigns" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  if (!profile?.is_admin) redirect("/dashboard");

  return (
    <div>
      <header className="h-20 flex items-center bg-[#100F17] border-b border-border">
        <div className="max-w-[1200px] mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="text-[0.7rem] font-bold uppercase tracking-widest text-[#C9B6FF] bg-violet/15 border border-violet/35 rounded-full px-2.5 py-1">
              Admin
            </span>
          </div>
          <div className="flex gap-4 items-center">
            <Link href="/dashboard" className="text-sm text-muted">
              ← Your campaigns
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="max-w-[1200px] mx-auto px-6 pt-8">
        <nav className="flex gap-2 mb-8 border-b border-border">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="px-4 py-3 text-sm font-semibold text-muted hover:text-foreground border-b-2 border-transparent hover:border-violet no-underline"
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 pb-24">{children}</div>
    </div>
  );
}
