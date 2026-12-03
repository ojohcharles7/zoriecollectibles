import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Decorative flower accent: a circular photo of a bloom framed by a gold
 * petal ring, used to soften the hero. Scales entirely with its container.
 */
export function FlowerAccent({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none animate-float", className)}
    >
      <div className="relative h-full w-full -rotate-8">
        {/* Gold petal ring */}
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <radialGradient id="zc-flower-petal" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#d8bc72" />
              <stop offset="100%" stopColor="#b8912f" />
            </radialGradient>
          </defs>
          {Array.from({ length: 12 }).map((_, i) => (
            <path
              key={i}
              d="M 0 62 C 13 78, 15 98, 0 104 C -15 98, -13 78, 0 62 Z"
              fill="url(#zc-flower-petal)"
              stroke="#9c7721"
              strokeOpacity="0.3"
              strokeWidth="1"
              transform={`rotate(${i * 30})`}
            />
          ))}
        </svg>

        {/* Circular flower photo */}
        <div className="absolute inset-[13%] overflow-hidden rounded-full border border-gold/60 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.6)]">
          <Image
            src="/images/flower.jpg"
            alt=""
            fill
            sizes="220px"
            className="object-cover"
          />
          <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/15" />
        </div>
      </div>
    </div>
  );
}
