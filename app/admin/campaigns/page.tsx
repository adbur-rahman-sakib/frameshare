import { createClient } from "@/lib/supabase/server";
import { AdminCampaignsTable } from "./admin-campaigns-table";
import type { Campaign, Profile } from "@/lib/types";

export const metadata = { title: "Campaigns" };

export default async function AdminCampaignsPage() {
  const supabase = await createClient();

  const [{ data: campaigns }, { data: profiles }] = await Promise.all([
    supabase
      .from("campaigns")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Campaign[]>(),
    supabase
      .from("profiles")
      .select("id, email")
      .returns<Pick<Profile, "id" | "email">[]>(),
  ]);

  const emailByUserId = new Map((profiles ?? []).map((p) => [p.id, p.email]));

  return (
    <div>
      <h1 className="font-display text-[2rem] font-bold m-0 mb-6">
        Campaigns ({campaigns?.length ?? 0})
      </h1>
      <AdminCampaignsTable
        initialCampaigns={campaigns ?? []}
        emailByUserId={Object.fromEntries(emailByUserId)}
      />
    </div>
  );
}
