"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export function AdminUsersTable({
  initialProfiles,
  campaignCounts,
  currentUserId,
}: {
  initialProfiles: Profile[];
  campaignCounts: Record<string, number>;
  currentUserId: string;
}) {
  const [profiles, setProfiles] = useState(initialProfiles);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function toggleSuspend(p: Profile) {
    const next = !p.is_suspended;
    if (
      !window.confirm(
        next
          ? `Suspend ${p.email}? They'll be logged out, blocked from logging back in, and their existing campaign links will show as unavailable.`
          : `Unsuspend ${p.email}? They'll be able to log in and their campaign links will work again.`
      )
    )
      return;

    setPendingId(p.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ is_suspended: next })
      .eq("id", p.id);
    setPendingId(null);

    if (error) {
      window.alert(error.message);
      return;
    }
    setProfiles((ps) =>
      ps.map((row) => (row.id === p.id ? { ...row, is_suspended: next } : row))
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="text-left text-muted-2 text-xs uppercase tracking-wide">
            <th className="px-5 py-3 font-semibold">Name</th>
            <th className="px-5 py-3 font-semibold">Email</th>
            <th className="px-5 py-3 font-semibold">Joined</th>
            <th className="px-5 py-3 font-semibold">Campaigns</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {profiles.map((p) => (
            <tr key={p.id}>
              <td className="px-5 py-3.5">{p.name || "—"}</td>
              <td className="px-5 py-3.5 text-muted">{p.email}</td>
              <td className="px-5 py-3.5 text-muted-2">
                {new Date(p.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </td>
              <td className="px-5 py-3.5">{campaignCounts[p.id] ?? 0}</td>
              <td className="px-5 py-3.5">
                <div className="flex gap-1.5 flex-wrap">
                  {p.is_admin && (
                    <span className="text-[0.7rem] font-bold uppercase tracking-wide text-[#C9B6FF] bg-violet/15 border border-violet/35 rounded-full px-2 py-0.5">
                      Admin
                    </span>
                  )}
                  {p.is_suspended && (
                    <span className="text-[0.7rem] font-bold uppercase tracking-wide text-danger bg-danger/10 border border-danger/30 rounded-full px-2 py-0.5">
                      Suspended
                    </span>
                  )}
                </div>
              </td>
              <td className="px-5 py-3.5 text-right">
                {p.id !== currentUserId && (
                  <button
                    onClick={() => toggleSuspend(p)}
                    disabled={pendingId === p.id}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer border disabled:opacity-50 ${
                      p.is_suspended
                        ? "text-[#C9B6FF] border-violet/30 bg-transparent hover:bg-violet/10"
                        : "text-danger border-danger/30 bg-transparent hover:bg-danger/10"
                    }`}
                  >
                    {p.is_suspended ? "Unsuspend" : "Suspend"}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {profiles.length === 0 && (
            <tr>
              <td colSpan={6} className="px-5 py-8 text-center text-muted">
                No users yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
