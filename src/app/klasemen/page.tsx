import { StandingsTable } from "@/components/StandingsTable";
import { getStandings } from "@/services/match-service";

export const revalidate = 120;

export default async function StandingsPage() {
  const [premierLeague, laLiga, serieA, bundesliga, ligue1] = await Promise.all([
    getStandings("premier-league"),
    getStandings("la-liga"),
    getStandings("serie-a"),
    getStandings("bundesliga"),
    getStandings("ligue-1"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-editorial text-3xl font-bold">Klasemen Liga</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Update klasemen real-time kompetisi sepakbola top dunia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <StandingsTable rows={premierLeague} title="Premier League" />
        <StandingsTable rows={laLiga} title="La Liga" />
        <StandingsTable rows={serieA} title="Serie A" />
        <StandingsTable rows={bundesliga} title="Bundesliga" />
        <StandingsTable rows={ligue1} title="Ligue 1" />
      </div>
    </div>
  );
}
