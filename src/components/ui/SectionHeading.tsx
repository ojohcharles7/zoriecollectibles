import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  action?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  align = "left",
  className,
}: Props) {
  return (
    <div
      className={cn(
        "mb-10 flex gap-5 sm:mb-12",
        align === "center"
          ? "flex-col items-center text-center"
          : "flex-col items-start justify-between sm:flex-row sm:items-end",
        className,
      )}
    >
      <div className={cn(align === "center" && "max-w-2xl")}>
        {eyebrow ? (
          <div
            className={cn(
              "mb-3 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold",
              align === "center" && "justify-center",
            )}
          >
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-gold/70" />
            {eyebrow}
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-gold/70" />
          </div>
        ) : null}
        <h2 className="section-title">{title}</h2>
        {lead ? <p className="section-lead mt-3 text-sm sm:text-base">{lead}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
