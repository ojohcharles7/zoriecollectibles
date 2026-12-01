import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "gold" | "forest" | "outline" | "outline-cream" | "ghost";
type Size = "default" | "lg" | "sm" | "xs";

const VARIANTS: Record<Variant, string> = {
  gold: "btn-gold",
  forest: "btn-forest",
  outline: "btn-outline",
  "outline-cream": "btn-outline-cream",
  ghost: "btn-ghost",
};

const SIZES: Record<Size, string> = {
  default: "",
  lg: "btn-lg",
  sm: "btn-sm",
  xs: "btn-xs",
};

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  variant = "forest",
  size = "default",
  className,
  children,
  ...props
}: BaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("btn", VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "forest",
  size = "default",
  className,
  children,
  ...props
}: BaseProps & { href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">) {
  const external = /^https?:|^mailto:|^tel:/.test(href);
  if (external) {
    return (
      <a
        href={href}
        className={cn("btn", VARIANTS[variant], SIZES[size], className)}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cn("btn", VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </Link>
  );
}
