"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Campaign } from "@/lib/types";

const CANVAS_SIZE = 1200;

type Transform = { scale: number; x: number; y: number; rotate: number };
const DEFAULT_TRANSFORM: Transform = { scale: 1, x: 0, y: 0, rotate: 0 };

export function CampaignClient({
  campaign,
  initialVerified,
  initialEmail,
}: {
  campaign: Campaign;
  initialVerified: boolean;
  initialEmail: string;
}) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [transform, setTransform] = useState<Transform>(DEFAULT_TRANSFORM);
  const [downloads, setDownloads] = useState(campaign.downloads);
  const [shareLabel, setShareLabel] = useState("Copy");

  const [verified, setVerified] = useState(initialVerified);
  const [otpStage, setOtpStage] = useState<"email" | "code">("email");
  const [otpEmail, setOtpEmail] = useState(initialEmail);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const ribbonImgRef = useRef<HTMLImageElement | null>(null);
  const dragState = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );
  const draggingRef = useRef(false);

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1C1C28";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const photoImg = photoImgRef.current;
    if (photoImg && photoImg.complete && photoImg.naturalWidth) {
      const { scale, x, y, rotate } = transform;
      const base = Math.max(
        canvas.width / photoImg.naturalWidth,
        canvas.height / photoImg.naturalHeight
      );
      const s = base * scale;
      ctx.save();
      ctx.translate(canvas.width / 2 + x, canvas.height / 2 + y);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.drawImage(
        photoImg,
        (-photoImg.naturalWidth * s) / 2,
        (-photoImg.naturalHeight * s) / 2,
        photoImg.naturalWidth * s,
        photoImg.naturalHeight * s
      );
      ctx.restore();
    }

    const ribbonImg = ribbonImgRef.current;
    if (ribbonImg && ribbonImg.complete && ribbonImg.naturalWidth) {
      ctx.drawImage(ribbonImg, 0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    if (photo) drawCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transform, photo]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setTransform(DEFAULT_TRANSFORM);

      const img = new Image();
      img.onload = () => {
        photoImgRef.current = img;
        drawCanvas();
      };
      img.src = dataUrl;

      if (!ribbonImgRef.current) {
        const ribbon = new Image();
        ribbon.crossOrigin = "anonymous";
        ribbon.onload = () => {
          ribbonImgRef.current = ribbon;
          drawCanvas();
        };
        ribbon.src = campaign.ribbon_url;
      }

      setPhoto(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    try {
      canvasRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // pointer capture is best-effort
    }
    dragState.current = {
      x: e.clientX,
      y: e.clientY,
      ox: transform.x,
      oy: transform.y,
    };
    draggingRef.current = true;
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current || !dragState.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const factor = canvas.width / rect.width;
    const dx = (e.clientX - dragState.current.x) * factor;
    const dy = (e.clientY - dragState.current.y) * factor;
    setTransform((t) => ({
      ...t,
      x: dragState.current!.ox + dx,
      y: dragState.current!.oy + dy,
    }));
  }

  function onPointerUp() {
    dragState.current = null;
    draggingRef.current = false;
  }

  async function downloadImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let url: string;
    try {
      url = canvas.toDataURL("image/png");
    } catch {
      window.alert(
        "Couldn't export this image (browser blocked reading the canvas). Try a different browser or contact the campaign owner."
      );
      return;
    }
    const a = document.createElement("a");
    const name =
      campaign.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(
        /(^-|-$)/g,
        ""
      ) || "framed-photo";
    a.href = url;
    a.download = `${name}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    const supabase = createClient();
    supabase.rpc("increment_campaign_downloads", { campaign_id: campaign.id });
    setDownloads((d) => d + 1);
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // clipboard API unavailable
    }
    setShareLabel("Copied!");
    setTimeout(() => setShareLabel("Copy"), 1500);
  }

  function shareOn(kind: "facebook" | "twitter" | "whatsapp") {
    const url = shareUrl;
    const title = campaign.title;
    let target = "";
    if (kind === "facebook")
      target =
        "https://www.facebook.com/sharer/sharer.php?u=" +
        encodeURIComponent(url);
    if (kind === "twitter")
      target =
        "https://twitter.com/intent/tweet?url=" +
        encodeURIComponent(url) +
        "&text=" +
        encodeURIComponent("Check out my photo for " + title);
    if (kind === "whatsapp")
      target =
        "https://wa.me/?text=" + encodeURIComponent(title + " " + url);
    window.open(target, "_blank", "noopener");
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setOtpError(null);
    if (!/^\S+@\S+\.\S+$/.test(otpEmail)) {
      setOtpError("Enter a valid email address.");
      return;
    }
    setOtpLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: otpEmail,
      options: { shouldCreateUser: true },
    });
    setOtpLoading(false);
    if (error) {
      setOtpError(error.message);
      return;
    }
    setOtpStage("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setOtpError(null);
    if (!otpCode.trim()) {
      setOtpError("Enter the code we emailed you.");
      return;
    }
    setOtpLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: otpEmail,
      token: otpCode.trim(),
      type: "email",
    });
    setOtpLoading(false);
    if (error) {
      setOtpError("That code didn't work — check it and try again.");
      return;
    }
    setVerified(true);
  }

  async function useDifferentEmail() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setVerified(false);
    setOtpStage("email");
    setOtpCode("");
    setOtpEmail("");
  }

  if (!verified) {
    return (
      <div className="bg-surface border border-border rounded-[20px] p-9 w-full max-w-[440px] shadow-[0_20px_60px_rgba(0,0,0,0.4)] flex flex-col items-center gap-4 text-center">
        <span className="inline-block whitespace-nowrap px-3.5 py-1.5 rounded-full bg-violet/15 border border-violet/35 text-[#C9B6FF] text-[0.72rem] font-bold tracking-[1.5px] uppercase">
          Campaign
        </span>
        <h1 className="m-0 font-display text-[1.7rem] font-bold">
          {campaign.title}
        </h1>
        <div
          className="w-full h-[140px] rounded-2xl bg-surface-2 bg-center bg-contain bg-no-repeat"
          style={{ backgroundImage: `url(${campaign.ribbon_url})` }}
        />
        {otpStage === "email" ? (
          <form onSubmit={sendCode} className="w-full flex flex-col gap-3">
            <p className="m-0 text-muted text-sm">
              Verify your email to frame a photo for this campaign.
            </p>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={otpEmail}
              onChange={(e) => setOtpEmail(e.target.value)}
              className="w-full box-border bg-surface-2 border border-white/10 rounded-[10px] px-3.5 py-3 text-foreground text-[0.95rem] outline-none focus:border-violet"
            />
            {otpError && (
              <p className="m-0 text-danger text-sm">{otpError}</p>
            )}
            <button
              type="submit"
              disabled={otpLoading}
              className="w-full brand-gradient border-none text-white py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {otpLoading ? "Sending…" : "Send Verification Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyCode} className="w-full flex flex-col gap-3">
            <p className="m-0 text-muted text-sm">
              Enter the code we emailed to <strong>{otpEmail}</strong>.
            </p>
            <input
              inputMode="numeric"
              required
              placeholder="6-digit code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="w-full box-border bg-surface-2 border border-white/10 rounded-[10px] px-3.5 py-3 text-foreground text-[0.95rem] text-center tracking-[0.3em] outline-none focus:border-violet"
            />
            {otpError && (
              <p className="m-0 text-danger text-sm">{otpError}</p>
            )}
            <button
              type="submit"
              disabled={otpLoading}
              className="w-full brand-gradient border-none text-white py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {otpLoading ? "Verifying…" : "Verify & Continue"}
            </button>
            <button
              type="button"
              onClick={() => setOtpStage("email")}
              className="text-[0.82rem] text-center bg-transparent border-none cursor-pointer text-violet-light"
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    );
  }

  if (!photo) {
    return (
      <div className="bg-surface border border-border rounded-[20px] p-9 w-full max-w-[440px] shadow-[0_20px_60px_rgba(0,0,0,0.4)] flex flex-col items-center gap-4 text-center">
        <span className="inline-block whitespace-nowrap px-3.5 py-1.5 rounded-full bg-violet/15 border border-violet/35 text-[#C9B6FF] text-[0.72rem] font-bold tracking-[1.5px] uppercase">
          Campaign
        </span>
        <h1 className="m-0 font-display text-[1.7rem] font-bold">
          {campaign.title}
        </h1>
        <p className="m-0 text-muted">
          Upload a photo to add this ribbon and download your framed picture.
        </p>
        <div
          className="w-full h-[180px] rounded-2xl bg-surface-2 bg-center bg-contain bg-no-repeat"
          style={{ backgroundImage: `url(${campaign.ribbon_url})` }}
        />
        <label className="relative block w-full box-border border-2 border-dashed border-white/[0.16] rounded-2xl px-5 py-8 text-center cursor-pointer bg-surface-2">
          <input
            type="file"
            accept="image/*"
            onChange={onFile}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-2">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#B79CFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="m-0 font-bold">Click to upload your photo</p>
            <p className="m-0 text-[0.78rem] text-muted-2">JPG or PNG</p>
          </div>
        </label>
        <button
          onClick={useDifferentEmail}
          className="text-[0.78rem] text-center bg-transparent border-none cursor-pointer text-muted-2"
        >
          Not {otpEmail}? Use a different email
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-6 py-8 w-full">
      <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 items-start">
        <div className="bg-surface border border-border rounded-2xl p-5">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="w-full aspect-square block rounded-xl bg-surface-2 cursor-grab touch-none"
          />
          <p className="my-3 text-center text-[0.78rem] text-muted-2">
            Drag the photo to reposition it under the frame
          </p>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-[#D8D6E6] mb-1.5">
                Zoom
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={transform.scale}
                onChange={(e) =>
                  setTransform((t) => ({
                    ...t,
                    scale: parseFloat(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm text-[#D8D6E6] mb-1.5">
                Straighten
              </label>
              <input
                type="range"
                min="-30"
                max="30"
                step="1"
                value={transform.rotate}
                onChange={(e) =>
                  setTransform((t) => ({
                    ...t,
                    rotate: parseFloat(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
            <button
              onClick={() => setTransform(DEFAULT_TRANSFORM)}
              className="self-start bg-transparent border border-white/[0.14] text-foreground px-4 py-[9px] rounded-[9px] font-semibold text-[0.85rem] cursor-pointer hover:bg-white/[0.06]"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="m-0 font-display text-[1.2rem] font-bold">
            {campaign.title}
          </h2>
          <button
            onClick={downloadImage}
            className="w-full brand-gradient border-none text-white py-[15px] rounded-xl font-bold text-base cursor-pointer shadow-[0_8px_20px_rgba(139,92,246,0.3)] flex items-center justify-center gap-2"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Photo
          </button>
          <p className="m-0 text-[0.78rem] text-muted-2 text-center">
            {downloads} downloads so far
          </p>
          <div className="h-px bg-border" />
          <p className="m-0 font-bold text-sm">Share</p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => shareOn("facebook")}
              className="bg-surface-2 border border-white/10 text-foreground px-4 py-[9px] rounded-[9px] font-semibold text-[0.85rem] cursor-pointer"
            >
              Facebook
            </button>
            <button
              onClick={() => shareOn("twitter")}
              className="bg-surface-2 border border-white/10 text-foreground px-4 py-[9px] rounded-[9px] font-semibold text-[0.85rem] cursor-pointer"
            >
              Twitter / X
            </button>
            <button
              onClick={() => shareOn("whatsapp")}
              className="bg-surface-2 border border-white/10 text-foreground px-4 py-[9px] rounded-[9px] font-semibold text-[0.85rem] cursor-pointer"
            >
              WhatsApp
            </button>
          </div>
          <div className="flex gap-2 items-center bg-surface-2 rounded-[9px] px-2.5 py-2">
            <code className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[0.72rem] text-muted-2">
              {shareUrl}
            </code>
            <button
              onClick={copyShareLink}
              className="bg-transparent border-none text-[#C9B6FF] font-bold text-[0.8rem] cursor-pointer"
            >
              {shareLabel}
            </button>
          </div>
          <button
            onClick={() => {
              photoImgRef.current = null;
              setPhoto(null);
            }}
            className="text-[0.88rem] text-center bg-transparent border-none cursor-pointer text-violet-light"
          >
            ← Upload a different photo
          </button>
        </div>
      </div>
    </div>
  );
}
