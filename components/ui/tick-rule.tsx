/**
 * The tape-measure motif: a hairline baseline with tick marks rising from it,
 * major ticks numbered like a real measuring tape. Used once per screen as
 * a section divider — it's the one signature element of the visual identity.
 */
export function TickRule({
  className = "",
  count = 48,
  majorEvery = 6,
}: {
  className?: string;
  count?: number;
  majorEvery?: number;
}) {
  return (
    <div className={`relative h-8 w-full select-none ${className}`} aria-hidden="true">
      <div className="absolute inset-x-0 bottom-3 border-t border-border" />
      <div className="absolute inset-0 flex items-end justify-between">
        {Array.from({ length: count + 1 }).map((_, i) => {
          const isMajor = i % majorEvery === 0;
          return (
            <div key={i} className="flex flex-col items-center">
              <div
                className={
                  isMajor
                    ? "mb-3 h-3.5 w-px bg-accent"
                    : "mb-3 h-2 w-px bg-foreground/20"
                }
              />
              {isMajor && (
                <span className="font-mono text-[9px] tabular-nums text-foreground/35">
                  {i}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
