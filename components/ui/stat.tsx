export function Stat({
  label,
  value,
  unit,
  tone = "default",
}: {
  label: string;
  value: string;
  unit?: string;
  tone?: "default" | "accent" | "positive";
}) {
  const valueColor =
    tone === "accent" ? "text-accent" : tone === "positive" ? "text-positive" : "text-foreground";

  return (
    <div className="flex flex-col">
      <span className="font-mono text-xs uppercase tracking-wide text-foreground/45">{label}</span>
      <span className={`font-mono text-4xl font-bold leading-none tabular-nums ${valueColor} sm:text-5xl`}>
        {value}
        {unit && <span className="ml-1 text-lg font-normal text-foreground/40">{unit}</span>}
      </span>
    </div>
  );
}
