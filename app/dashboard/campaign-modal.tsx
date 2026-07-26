"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { campaignSchema, validateImageFile } from "@/lib/validation";
import { Field, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Campaign } from "@/lib/types";

type Props = {
  userId: string;
  editing: Campaign | null;
  onClose: () => void;
  onSaved: (campaign: Campaign, wasEdit: boolean) => void;
};

const EXT_BY_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function CampaignModal({ userId, editing, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    editing?.ribbon_url ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const problem = validateImageFile(f);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = campaignSchema.safeParse({ title });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (!file && !editing) {
      setError("Upload a ribbon or banner image.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    try {
      let ribbonUrl = editing?.ribbon_url ?? "";
      const campaignId = editing?.id ?? crypto.randomUUID();

      if (file) {
        const ext = EXT_BY_TYPE[file.type] || "png";
        const path = `${userId}/${campaignId}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("ribbons")
          .upload(path, file, { upsert: true });
        if (uploadError) throw uploadError;
        ribbonUrl = supabase.storage.from("ribbons").getPublicUrl(path)
          .data.publicUrl;
      }

      if (editing) {
        const { data, error: updateError } = await supabase
          .from("campaigns")
          .update({ title: parsed.data.title, ribbon_url: ribbonUrl })
          .eq("id", editing.id)
          .select()
          .single<Campaign>();
        if (updateError) throw updateError;
        onSaved(data, true);
      } else {
        const { data, error: insertError } = await supabase
          .from("campaigns")
          .insert({
            id: campaignId,
            user_id: userId,
            title: parsed.data.title,
            ribbon_url: ribbonUrl,
          })
          .select()
          .single<Campaign>();
        if (insertError) throw insertError;
        onSaved(data, false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-6">
      <div className="bg-surface border border-white/10 rounded-[20px] shadow-[0_25px_60px_rgba(0,0,0,0.5)] w-full max-w-[460px] p-8 relative">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 bg-transparent border-none cursor-pointer text-muted p-1 flex"
        >
          <svg
            width="20"
            height="20"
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
        <h2 className="m-0 mb-5 font-display text-[1.4rem] font-bold">
          {editing ? "Edit Campaign" : "Create Campaign"}
        </h2>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Campaign Title">
            <Input
              placeholder="e.g. Company Anniversary"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <div>
            <label className="block text-sm font-semibold text-[#D8D6E6] mb-2">
              Ribbon / Banner (PNG)
            </label>
            <label className="relative block border-2 border-dashed border-white/[0.16] rounded-[14px] p-5 text-center cursor-pointer bg-surface-2">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFile}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {previewUrl ? (
                <div
                  className="h-[100px] rounded-lg bg-background bg-center bg-contain bg-no-repeat"
                  style={{ backgroundImage: `url(${previewUrl})` }}
                />
              ) : (
                <p className="m-0 text-muted text-sm">
                  Click to upload a transparent PNG ribbon or banner
                </p>
              )}
            </label>
            <p className="mt-2 mb-0 text-[0.75rem] text-muted-2">
              PNG with transparency works best over photos. Max 5MB.
            </p>
          </div>
          {error && <p className="m-0 text-danger text-sm">{error}</p>}
          <div className="flex gap-3 justify-end mt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving…"
                : editing
                ? "Save Changes"
                : "Create Campaign"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
