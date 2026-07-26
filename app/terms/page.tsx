import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-[72px] flex items-center border-b border-border bg-[#100F17] px-6">
        <Logo size="sm" />
      </header>
      <div className="max-w-[720px] mx-auto px-6 py-16 flex flex-col gap-5">
        <h1 className="font-display text-3xl font-bold m-0">
          Terms of Service
        </h1>
        <p className="text-muted-2 text-sm m-0">
          This is placeholder boilerplate, not a substitute for review by a
          lawyer. Replace this page with real terms before launching
          publicly.
        </p>
        <p className="text-muted m-0">
          By creating an account or using a shared campaign link, you agree
          to use FrameShare only to upload images you have the right to use,
          and not to upload content that is illegal, infringing, or abusive.
          Campaign organizers are responsible for the ribbon/banner artwork
          they upload. Visitors are responsible for the photos they upload
          and download.
        </p>
        <p className="text-muted m-0">
          We may remove content or suspend accounts that violate these
          terms. The service is provided &quot;as is&quot; without warranty
          of any kind.
        </p>
        <Link href="/">← Back to home</Link>
      </div>
    </div>
  );
}
