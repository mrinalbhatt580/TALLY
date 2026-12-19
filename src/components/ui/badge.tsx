import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-paper text-ink-soft border-line",
  brand: "bg-brand-tint text-brand-strong border-transparent",
  signal: "bg-signal-tint text-signal border-transparent",
  danger: "bg-danger-tint text-danger border-transparent",
  ok: "bg-ok-tint text-ok border-transparent",
};

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return <span className={cn("inline-flex items-center rounded-control border px-2 py-0.5 text-xs font-medium", tones[tone], className)} {...props} />;
}
