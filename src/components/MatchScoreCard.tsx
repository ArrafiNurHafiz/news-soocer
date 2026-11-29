import type { MatchView } from "@/services/match-service";

export function MatchScoreCard({ match }: { match: MatchView }) {
  const isLive = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";
  const kickoff = new Date(match.kickoffAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="border bg-white p-3.5 text-sm transition-colors hover:border-black"
      style={{ borderColor: "var(--border-secondary)" }}
    >
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.09em]">
        <span style={{ color: "var(--text-secondary)" }}>{match.leagueName}</span>
        {isLive ? (
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 font-bold text-white"
            style={{ backgroundColor: "var(--accent-live)" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
        ) : (
          <span className="tabular-nums text-black">
            {isFinished ? "FT" : `${kickoff} WIB`}
          </span>
        )}
      </div>
      <div className="space-y-1.5 font-medium text-black">
        <div className="flex items-center justify-between">
          <span className="truncate pr-2">{match.homeTeam}</span>
          <span className="tabular-nums font-bold">{match.homeScore ?? "-"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="truncate pr-2">{match.awayTeam}</span>
          <span className="tabular-nums font-bold">{match.awayScore ?? "-"}</span>
        </div>
      </div>
    </div>
  );
}
