import { createClient } from "@/lib/supabase/server";
import type { Campaign, Profile } from "@/lib/types";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <p className="m-0 text-muted-2 text-sm">{label}</p>
      <p className="m-0 mt-2 font-display text-3xl font-bold">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

type ActivityItem = {
  id: string;
  kind: "signup" | "campaign";
  label: string;
  at: string;
};

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [
    { count: userCount },
    { count: campaignCount },
    { data: totals },
    { data: recentProfiles },
    { data: recentCampaigns },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("campaigns").select("*", { count: "exact", head: true }),
    supabase.from("campaigns").select("views, downloads").returns<
      Pick<Campaign, "views" | "downloads">[]
    >(),
    supabase
      .from("profiles")
      .select("id, name, email, created_at")
      .order("created_at", { ascending: false })
      .limit(10)
      .returns<Pick<Profile, "id" | "name" | "email" | "created_at">[]>(),
    supabase
      .from("campaigns")
      .select("id, title, created_at")
      .order("created_at", { ascending: false })
      .limit(10)
      .returns<Pick<Campaign, "id" | "title" | "created_at">[]>(),
  ]);

  const totalViews = (totals ?? []).reduce((sum, c) => sum + c.views, 0);
  const totalDownloads = (totals ?? []).reduce(
    (sum, c) => sum + c.downloads,
    0
  );

  const activity: ActivityItem[] = [
    ...(recentProfiles ?? []).map((p) => ({
      id: `signup-${p.id}`,
      kind: "signup" as const,
      label: `${p.name || p.email} signed up`,
      at: p.created_at,
    })),
    ...(recentCampaigns ?? []).map((c) => ({
      id: `campaign-${c.id}`,
      kind: "campaign" as const,
      label: `Campaign created: "${c.title}"`,
      at: c.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 15);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-[2rem] font-bold m-0 mb-6">
          Overview
        </h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={userCount ?? 0} />
          <StatCard label="Total Campaigns" value={campaignCount ?? 0} />
          <StatCard label="Total Views" value={totalViews} />
          <StatCard label="Total Downloads" value={totalDownloads} />
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold m-0 mb-4">
          Recent Activity
        </h2>
        <div className="bg-surface border border-border rounded-2xl divide-y divide-border">
          {activity.length === 0 && (
            <p className="m-0 p-6 text-muted text-center">
              Nothing yet.
            </p>
          )}
          {activity.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    item.kind === "signup" ? "bg-violet" : "bg-pink"
                  }`}
                />
                <span className="text-sm">{item.label}</span>
              </div>
              <span className="text-xs text-muted-2 whitespace-nowrap">
                {new Date(item.at).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
