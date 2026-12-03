import { cn } from "@/lib/utils";

export function Badge({
  children,
  variant = "gold",
  className,
}: {
  children: React.ReactNode;
  variant?: "gold" | "dark" | "soft" | "outline";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
        variant === "gold" && "bg-gradient-to-br from-[#f8c99c] to-[#d17c33] text-[#361608]",
        variant === "dark" && "bg-forest-dark text-cream",
        variant === "soft" && "bg-gold-pale text-forest-ink",
        variant === "outline" && "border border-edge text-muted-strong",
        className,
      )}
    >
      {children}
    </span>
  );
}
