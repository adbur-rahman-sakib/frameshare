import { createClient } from "@/lib/supabase/server";
import { AdminUsersTable } from "./admin-users-table";
import type { Campaign, Profile } from "@/lib/types";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const [
    {
      data: { user },
    },
    { data: profiles },
    { data: campaigns },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Profile[]>(),
    supabase
      .from("campaigns")
      .select("user_id")
      .returns<Pick<Campaign, "user_id">[]>(),
  ]);

  const campaignCounts: Record<string, number> = {};
  for (const c of campaigns ?? []) {
    campaignCounts[c.user_id] = (campaignCounts[c.user_id] ?? 0) + 1;
  }

  return (
    <div>
      <h1 className="font-display text-[2rem] font-bold m-0 mb-6">
        Users ({profiles?.length ?? 0})
      </h1>
      <AdminUsersTable
        initialProfiles={profiles ?? []}
        campaignCounts={campaignCounts}
        currentUserId={user?.id ?? ""}
      />
    </div>
  );
}
