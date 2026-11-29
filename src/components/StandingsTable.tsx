import type { StandingRow } from "@/db/schema";

interface StandingsTableProps {
  rows: StandingRow[];
  title?: string;
  compact?: boolean;
}

export function StandingsTable({ rows, title, compact = false }: StandingsTableProps) {
  const visibleRows = compact ? rows.slice(0, 5) : rows;

  return (
    <div
      className="overflow-hidden rounded-[14px] border"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {title && (
        <div className="border-b px-4 py-3 font-display text-sm font-bold" style={{ borderColor: "var(--border-default)" }}>
          {title}
        </div>
      )}
      {visibleRows.length === 0 ? (
        <p className="p-4 text-sm" style={{ color: "var(--text-muted)" }}>
          Data klasemen belum tersedia.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-secondary)" }}>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Klub</th>
                <th className="px-2 py-2 text-right">M</th>
                {!compact && (
                  <>
                    <th className="px-2 py-2 text-right">M</th>
                    <th className="px-2 py-2 text-right">S</th>
                    <th className="px-2 py-2 text-right">K</th>
                  </>
                )}
                <th className="px-2 py-2 text-right">SG</th>
                <th className="px-3 py-2 text-right font-bold">Poin</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.team} className="border-t odd:bg-white even:bg-slate-50/50" style={{ borderColor: "var(--border-default)" }}>
                  <td className="px-3 py-2 tabular-nums font-semibold">{row.position}</td>
                  <td className="px-3 py-2 font-medium">{row.team}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{row.played}</td>
                  {!compact && (
                    <>
                      <td className="px-2 py-2 text-right tabular-nums">{row.won}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{row.draw}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{row.lost}</td>
                    </>
                  )}
                  <td className="px-2 py-2 text-right tabular-nums">{row.goalDiff}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-bold">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
