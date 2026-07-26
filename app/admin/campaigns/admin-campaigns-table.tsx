"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Campaign } from "@/lib/types";

export function AdminCampaignsTable({
  initialCampaigns,
  emailByUserId,
}: {
  initialCampaigns: Campaign[];
  emailByUserId: Record<string, string>;
}) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);

  async function onDelete(id: string, title: string) {
    if (
      !window.confirm(
        `Delete "${title}"? This removes it for everyone and cannot be undone.`
      )
    )
      return;
    const supabase = createClient();
    const { error } = await supabase.from("campaigns").delete().eq("id", id);
    if (error) {
      window.alert(error.message);
      return;
    }
    setCampaigns((cs) => cs.filter((c) => c.id !== id));
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="text-left text-muted-2 text-xs uppercase tracking-wide">
            <th className="px-5 py-3 font-semibold">Campaign</th>
            <th className="px-5 py-3 font-semibold">Owner</th>
            <th className="px-5 py-3 font-semibold">Created</th>
            <th className="px-5 py-3 font-semibold">Views</th>
            <th className="px-5 py-3 font-semibold">Downloads</th>
            <th className="px-5 py-3 font-semibold" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {campaigns.map((c) => (
            <tr key={c.id}>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg bg-surface-2 bg-center bg-contain bg-no-repeat shrink-0"
                    style={{ backgroundImage: `url(${c.ribbon_url})` }}
                  />
                  <span className="font-semibold">{c.title}</span>
                </div>
              </td>
              <td className="px-5 py-3.5 text-muted">
                {emailByUserId[c.user_id] ?? c.user_id}
              </td>
              <td className="px-5 py-3.5 text-muted-2">
                {new Date(c.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </td>
              <td className="px-5 py-3.5">{c.views}</td>
              <td className="px-5 py-3.5">{c.downloads}</td>
              <td className="px-5 py-3.5 text-right">
                <button
                  onClick={() => onDelete(c.id, c.title)}
                  className="text-danger bg-transparent border border-danger/30 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-danger/10"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {campaigns.length === 0 && (
            <tr>
              <td colSpan={6} className="px-5 py-8 text-center text-muted">
                No campaigns yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
