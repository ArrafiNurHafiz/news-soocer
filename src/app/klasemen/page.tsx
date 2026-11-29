import { StandingsTable } from "@/components/StandingsTable";
import { getStandings } from "@/services/match-service";

export const revalidate = 300;

export default async function StandingsPage() {
  const [liga1, premierLeague] = await Promise.all([
    getStandings("liga-1-indonesia"),
    getStandings("premier-league"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Klasemen Liga</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Update klasemen Liga 1 Indonesia dan kompetisi top Eropa.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StandingsTable rows={liga1} title="Liga 1 Indonesia" />
        <StandingsTable rows={premierLeague} title="Premier League" />
      </div>
    </div>
  );
}
