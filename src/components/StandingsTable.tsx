import type { StandingRow } from "@/db/schema";

interface StandingsTableProps {
  rows: StandingRow[];
  title?: string;
  compact?: boolean;
}

export function StandingsTable({ rows, title, compact = false }: StandingsTableProps) {
  const visibleRows = compact ? rows.slice(0, 6) : rows;

  return (
    <div className="border-t-2 border-black bg-white">
      {title && (
        <div
          className="border-b py-3 font-serif-editorial text-lg font-semibold text-black"
          style={{ borderColor: "var(--border-secondary)" }}
        >
          {title}
        </div>
      )}
      {visibleRows.length === 0 ? (
        <p className="py-4 text-xs uppercase tracking-[0.08em]" style={{ color: "var(--text-secondary)" }}>
          Data klasemen belum tersedia.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr
                className="border-b text-[10px] font-semibold uppercase tracking-[0.08em]"
                style={{ borderColor: "var(--border-primary)", color: "var(--text-secondary)" }}
              >
                <th className="py-2.5 pr-2">#</th>
                <th className="py-2.5 pr-2">Klub</th>
                <th className="px-2 py-2.5 text-right">M</th>
                {!compact && (
                  <>
                    <th className="px-2 py-2.5 text-right">M</th>
                    <th className="px-2 py-2.5 text-right">S</th>
                    <th className="px-2 py-2.5 text-right">K</th>
                  </>
                )}
                <th className="px-2 py-2.5 text-right">SG</th>
                <th className="pl-2 py-2.5 text-right font-bold text-black">Poin</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr
                  key={row.team}
                  className="border-b transition-colors hover:bg-[#fdfcf3]"
                  style={{ borderColor: "var(--border-secondary)" }}
                >
                  <td className="py-2.5 pr-2 tabular-nums font-semibold">{row.position}</td>
                  <td className="py-2.5 pr-2 font-medium text-black">{row.team}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{row.played}</td>
                  {!compact && (
                    <>
                      <td className="px-2 py-2.5 text-right tabular-nums">{row.won}</td>
                      <td className="px-2 py-2.5 text-right tabular-nums">{row.draw}</td>
                      <td className="px-2 py-2.5 text-right tabular-nums">{row.lost}</td>
                    </>
                  )}
                  <td className="px-2 py-2.5 text-right tabular-nums">{row.goalDiff}</td>
                  <td className="pl-2 py-2.5 text-right tabular-nums font-bold text-black">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
