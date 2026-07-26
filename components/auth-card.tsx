import { Logo } from "@/components/logo";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-surface border border-border rounded-[20px] p-9 w-full max-w-[400px] shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
        <div className="flex flex-col items-center gap-2.5 mb-2">
          <Logo />
        </div>
        <div className="flex flex-col items-center gap-2 mt-4 mb-2 text-center">
          <h1 className="font-display text-2xl font-bold m-0">{title}</h1>
          <p className="m-0 text-muted text-sm">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
