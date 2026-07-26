import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className = "", ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`w-full box-border bg-surface-2 border border-white/10 rounded-[10px] px-3.5 py-3 text-foreground text-[0.95rem] outline-none focus:border-violet ${className}`}
      {...props}
    />
  );
});

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#D8D6E6] mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
