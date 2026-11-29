import { MatchScoreCard } from "@/components/MatchScoreCard";
import { getMatches } from "@/services/match-service";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const matches = await getMatches();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Jadwal & Hasil Pertandingan</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Pantau skor langsung, hasil akhir, dan jadwal pertandingan Liga Indonesia & Eropa.
        </p>
      </div>

      {matches.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Belum ada data pertandingan tersedia.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <MatchScoreCard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
