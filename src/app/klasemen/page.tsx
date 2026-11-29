import { StandingsTable } from "@/components/StandingsTable";
import { getStandings } from "@/services/match-service";

export const dynamic = "force-dynamic";

export default async function StandingsPage() {
  const [premierLeague, laLiga, serieA] = await Promise.all([
    getStandings("premier-league"),
    getStandings("la-liga"),
    getStandings("serie-a"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Klasemen Liga</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Update klasemen real-time kompetisi sepakbola top dunia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StandingsTable rows={premierLeague} title="Premier League" />
        <StandingsTable rows={laLiga} title="La Liga" />
        <StandingsTable rows={serieA} title="Serie A" />
      </div>
    </div>
  );
}
