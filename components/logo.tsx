import Link from "next/link";

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  const box = size === "sm" ? "w-[30px] h-[30px]" : "w-9 h-9";
  const icon = size === "sm" ? 15 : 18;
  const text = size === "sm" ? "text-[1.1rem]" : "text-[1.3rem]";

  return (
    <Link href="/" className="flex items-center gap-2.5 no-underline">
      <div
        className={`${box} rounded-[10px] brand-gradient flex items-center justify-center shrink-0`}
      >
        <svg
          width={icon}
          height={icon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      </div>
      <span
        className={`font-display font-extrabold ${text} tracking-tight text-foreground`}
      >
        FrameShare
      </span>
    </Link>
  );
}
