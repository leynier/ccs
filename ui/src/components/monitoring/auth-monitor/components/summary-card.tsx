/**
 * SummaryCard - one figure in the monitor's summary strip
 */

interface SummaryCardProps {
  label: string;
  value: string | number;
  /** Only passed when the figure needs attention. */
  color?: string;
}

export function SummaryCard({ label, value, color }: SummaryCardProps) {
  return (
    <div className="bg-card px-4 py-2.5">
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold leading-tight tabular-nums" style={{ color }}>
          {value}
        </div>
      </div>
    </div>
  );
}
