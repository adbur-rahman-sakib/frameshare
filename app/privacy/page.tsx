import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-[72px] flex items-center border-b border-border bg-[#100F17] px-6">
        <Logo size="sm" />
      </header>
      <div className="max-w-[720px] mx-auto px-6 py-16 flex flex-col gap-5">
        <h1 className="font-display text-3xl font-bold m-0">
          Privacy Policy
        </h1>
        <p className="text-muted-2 text-sm m-0">
          This is placeholder boilerplate, not a substitute for review by a
          lawyer. Replace this page with a real privacy policy before
          launching publicly.
        </p>
        <p className="text-muted m-0">
          <strong className="text-foreground">Account data:</strong> when
          you register, we store your name, email, and a securely hashed
          password with our authentication provider (Supabase Auth). We
          never store or see your password in plain text.
        </p>
        <p className="text-muted m-0">
          <strong className="text-foreground">Campaign images:</strong>{" "}
          ribbon/banner images you upload as a campaign organizer are stored
          in cloud storage and are publicly accessible to anyone with the
          campaign link, by design.
        </p>
        <p className="text-muted m-0">
          <strong className="text-foreground">Visitor photos:</strong>{" "}
          photos uploaded by visitors to frame are processed entirely in
          their own browser and are never uploaded to our servers — only
          the final downloaded image ever leaves their device.
        </p>
        <Link href="/">← Back to home</Link>
      </div>
    </div>
  );
}
