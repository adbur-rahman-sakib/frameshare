"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { CampaignCard } from "./campaign-card";
import { CampaignModal } from "./campaign-modal";
import type { Campaign } from "@/lib/types";

export function CampaignsBoard({
  userId,
  initialCampaigns,
}: {
  userId: string;
  initialCampaigns: Campaign[];
}) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [modalState, setModalState] = useState<
    "closed" | "create" | { edit: Campaign }
  >("closed");
  const [justCreatedId, setJustCreatedId] = useState<string | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const linkFor = (id: string) => `${origin}/c/${id}`;

  function onSaved(campaign: Campaign, wasEdit: boolean) {
    if (wasEdit) {
      setCampaigns((cs) => cs.map((c) => (c.id === campaign.id ? campaign : c)));
    } else {
      setCampaigns((cs) => [campaign, ...cs]);
      setJustCreatedId(campaign.id);
    }
    setModalState("closed");
  }

  async function onDelete(id: string) {
    if (!window.confirm("Delete this campaign? This cannot be undone.")) return;
    const supabase = createClient();
    const { error } = await supabase.from("campaigns").delete().eq("id", id);
    if (error) {
      window.alert(error.message);
      return;
    }
    setCampaigns((cs) => cs.filter((c) => c.id !== id));
    if (justCreatedId === id) setJustCreatedId(null);
  }

  const justCreated = campaigns.find((c) => c.id === justCreatedId) ?? null;

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <h1 className="font-display text-[2rem] font-bold m-0">
          Your Campaigns
        </h1>
        <Button
          onClick={() => setModalState("create")}
          className="px-[22px] py-3"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Campaign
        </Button>
      </div>

      {justCreated && (
        <div className="mb-6 bg-surface border border-violet/35 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="m-0 mb-1.5 font-bold">Campaign created! Share this link:</p>
            <code className="bg-surface-2 px-2.5 py-1.5 rounded-lg text-[0.8rem] text-[#C9B6FF]">
              {linkFor(justCreated.id)}
            </code>
          </div>
          <button
            onClick={() => setJustCreatedId(null)}
            aria-label="Dismiss"
            className="bg-transparent border-none text-muted cursor-pointer p-1.5 flex"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {campaigns.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl py-12 px-6 text-center text-muted">
          No campaigns yet — create your first one to get a shareable link.
        </div>
      ) : (
        <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {campaigns.map((c) => (
            <CampaignCard
              key={c.id}
              campaign={c}
              link={linkFor(c.id)}
              onEdit={() => setModalState({ edit: c })}
              onDelete={() => onDelete(c.id)}
            />
          ))}
        </div>
      )}

      {modalState !== "closed" && (
        <CampaignModal
          userId={userId}
          editing={modalState === "create" ? null : modalState.edit}
          onClose={() => setModalState("closed")}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
