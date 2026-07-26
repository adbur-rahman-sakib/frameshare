import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { CampaignClient } from "./campaign-client";
import type { Campaign } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("title")
    .eq("id", id)
    .maybeSingle<Pick<Campaign, "title">>();

  if (!campaign) return { title: "Campaign Not Found" };
  return { title: campaign.title };
}

export default async function PublicCampaignPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .maybeSingle<Campaign>();

  let ownerSuspended = false;
  if (campaign) {
    const [, { data: suspended }] = await Promise.all([
      supabase.rpc("increment_campaign_views", { campaign_id: id }),
      supabase.rpc("is_campaign_owner_suspended", { campaign_id: id }),
    ]);
    ownerSuspended = !!suspended;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-[72px] flex items-center justify-center border-b border-border bg-[#100F17]">
        <Logo size="sm" />
      </header>
      <div className="flex-1 flex items-center justify-center p-10">
        {campaign && !ownerSuspended ? (
          <CampaignClient
            campaign={campaign}
            initialVerified={!!user}
            initialEmail={user?.email ?? ""}
          />
        ) : campaign && ownerSuspended ? (
          <div className="bg-surface border border-border rounded-[20px] p-9 w-full max-w-[420px] text-center flex flex-col gap-3 items-center">
            <h2 className="m-0 font-display">Campaign Unavailable</h2>
            <p className="m-0 text-muted">
              This campaign is no longer available.
            </p>
            <Link href="/">Go to FrameShare home</Link>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-[20px] p-9 w-full max-w-[420px] text-center flex flex-col gap-3 items-center">
            <h2 className="m-0 font-display">Campaign Not Found</h2>
            <p className="m-0 text-muted">
              This link may be expired or mistyped.
            </p>
            <Link href="/">Go to FrameShare home</Link>
          </div>
        )}
      </div>
    </div>
  );
}
