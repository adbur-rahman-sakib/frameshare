import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

const FEATURES = [
  {
    title: "Design Once",
    desc: "Upload a transparent PNG ribbon or banner for your campaign, cause, or event.",
    accent: "#8B5CF6",
    stroke: "#B79CFF",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </>
    ),
  },
  {
    title: "Share Everywhere",
    desc: "Send one link. Anyone can upload a photo and frame it themselves — no design skills needed.",
    accent: "#FF4D8D",
    stroke: "#FF9BC4",
    icon: (
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    title: "Instant Downloads",
    desc: "Photos are merged right in the browser and download in full resolution, ready to post.",
    accent: "#34D399",
    stroke: "#6EE7B7",
    icon: (
      <>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </>
    ),
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-[200px] -left-[150px] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.35),transparent_70%)] blur-[20px]" />
      <div className="pointer-events-none absolute top-[100px] -right-[200px] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,77,141,0.25),transparent_70%)] blur-[20px]" />

      <header className="h-20 flex items-center bg-background/75 backdrop-blur-md sticky top-0 z-10 border-b border-border">
        <div className="max-w-[1200px] mx-auto w-full px-6 flex items-center justify-between">
          <Logo />
          <div className="flex gap-3 items-center">
            <Link href="/login">
              <Button variant="outline" className="px-[22px] py-[11px]">
                Log In
              </Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative max-w-[820px] mx-auto px-6 pt-[110px] pb-[70px] text-center flex flex-col items-center gap-[22px]">
        <span className="inline-block whitespace-nowrap px-4 py-[7px] rounded-full bg-violet/15 border border-violet/35 text-[#C9B6FF] text-[0.78rem] font-bold tracking-[1.5px] uppercase">
          Campaign Photo Frames
        </span>
        <h1 className="font-display font-extrabold text-[clamp(2.6rem,5vw,4rem)] leading-[1.1] m-0 tracking-tight">
          Turn Every Supporter Into a{" "}
          <span className="brand-gradient-text">Storyteller</span>
        </h1>
        <p className="text-[1.15rem] text-muted leading-relaxed m-0 max-w-[600px]">
          Upload a ribbon or banner once. Share one link. Everyone who opens
          it can frame their own photo and download it in seconds.
        </p>
        <div className="flex gap-4 mt-3 flex-wrap justify-center">
          <Link href="/register">
            <Button className="px-8 py-4 text-[1.05rem]">
              Create a Campaign
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="px-8 py-4 text-[1.05rem]">
              Log In
            </Button>
          </Link>
        </div>
      </section>

      <section className="relative max-w-[1200px] mx-auto px-6 pt-8 pb-[110px]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-surface border border-border rounded-2xl p-7 flex flex-col gap-3.5"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: `${f.accent}26` }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={f.stroke}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {f.icon}
                </svg>
              </div>
              <h3 className="font-display font-bold text-[1.15rem] m-0">
                {f.title}
              </h3>
              <p className="m-0 text-muted text-[0.92rem] leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-muted-2 text-sm flex flex-col gap-2 items-center">
        <div className="flex gap-4">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </div>
        <span>&copy; {new Date().getFullYear()} FrameShare</span>
      </footer>
    </div>
  );
}
