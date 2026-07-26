import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { CampaignsBoard } from "./campaigns-board";
import type { Campaign, Profile } from "@/lib/types";

export const metadata = { title: "Your Campaigns" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: campaigns }] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single<Profile>(),
    supabase
      .from("campaigns")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .returns<Campaign[]>(),
  ]);

  return (
    <div>
      <header className="h-20 flex items-center bg-[#100F17] border-b border-border">
        <div className="max-w-[1200px] mx-auto w-full px-6 flex items-center justify-between">
          <Logo />
          <div className="flex gap-4 items-center">
            {profile?.is_admin && (
              <Link
                href="/admin"
                className="text-[0.7rem] font-bold uppercase tracking-widest text-[#C9B6FF] bg-violet/15 border border-violet/35 rounded-full px-2.5 py-1 no-underline"
              >
                Admin
              </Link>
            )}
            <span className="text-muted text-sm">
              {profile?.name || user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="max-w-[1200px] mx-auto px-6 pt-10 pb-24">
        <CampaignsBoard userId={user.id} initialCampaigns={campaigns ?? []} />
      </div>
    </div>
  );
}
