"use client";

import { useState } from "react";
import type { Campaign } from "@/lib/types";

type Props = {
  campaign: Campaign;
  link: string;
  onEdit: () => void;
  onDelete: () => void;
};

export function CampaignCard({ campaign, link, onEdit, onDelete }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // clipboard API unavailable — copy button just won't confirm
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const createdLabel = new Date(campaign.created_at).toLocaleDateString(
    undefined,
    { month: "short", day: "numeric", year: "numeric" }
  );

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
      <div
        className="h-[140px] rounded-xl bg-surface-2 bg-center bg-contain bg-no-repeat"
        style={{ backgroundImage: `url(${campaign.ribbon_url})` }}
      />
      <h3 className="m-0 font-display font-bold text-[1.1rem]">
        {campaign.title}
      </h3>
      <p className="m-0 text-[0.78rem] text-muted-2">
        Created {createdLabel} · {campaign.views} views ·{" "}
        {campaign.downloads} downloads
      </p>
      <div className="flex gap-2 items-center bg-surface-2 rounded-[9px] px-2.5 py-1.5">
        <code className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[0.72rem] text-muted-2">
          {link}
        </code>
        <button
          onClick={copyLink}
          className="bg-transparent border-none text-[#C9B6FF] font-bold text-[0.78rem] cursor-pointer"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <div className="flex gap-2 justify-end">
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open campaign"
          className="w-[34px] h-[34px] bg-transparent border border-white/10 rounded-[9px] text-[#D8D6E6] cursor-pointer flex items-center justify-center hover:bg-white/[0.06]"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </a>
        <button
          onClick={onEdit}
          aria-label="Edit campaign"
          className="w-[34px] h-[34px] bg-transparent border border-white/10 rounded-[9px] text-[#D8D6E6] cursor-pointer flex items-center justify-center hover:bg-white/[0.06]"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" />
          </svg>
        </button>
        <button
          onClick={onDelete}
          aria-label="Delete campaign"
          className="w-[34px] h-[34px] bg-transparent border border-white/10 rounded-[9px] text-danger cursor-pointer flex items-center justify-center hover:bg-danger/10"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
