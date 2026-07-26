import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "outline" | "ghost";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "brand-gradient text-white shadow-[0_8px_20px_rgba(139,92,246,0.3)] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(139,92,246,0.5)]",
  outline:
    "bg-transparent text-foreground border border-white/15 hover:bg-white/[0.06]",
  ghost: "bg-transparent text-muted hover:bg-white/[0.06]",
};

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }
>(function Button({ variant = "primary", className = "", ...props }, ref) {
  return (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 font-semibold text-sm cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
});
