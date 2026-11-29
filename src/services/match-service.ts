import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { StandingRow } from "@/db/schema";

export interface MatchView {
  id: number;
  leagueSlug: string;
  leagueName: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: "SCHEDULED" | "LIVE" | "FINISHED";
  kickoffAt: string;
}

export async function getMatches(leagueSlug?: string): Promise<MatchView[]> {
  const db = getDb();
  if (!db) return [];

  const rows = await db
    .select({
      id: schema.matchesCache.id,
      homeTeam: schema.matchesCache.homeTeam,
      awayTeam: schema.matchesCache.awayTeam,
      homeScore: schema.matchesCache.homeScore,
      awayScore: schema.matchesCache.awayScore,
      status: schema.matchesCache.status,
      kickoffAt: schema.matchesCache.kickoffAt,
      leagueSlug: schema.leagues.slug,
      leagueName: schema.leagues.name,
    })
    .from(schema.matchesCache)
    .innerJoin(schema.leagues, eq(schema.matchesCache.leagueId, schema.leagues.id))
    .orderBy(desc(schema.matchesCache.kickoffAt))
    .limit(30);

  const mapped: MatchView[] = rows.map((r) => ({
    id: r.id,
    leagueSlug: r.leagueSlug,
    leagueName: r.leagueName,
    homeTeam: r.homeTeam,
    awayTeam: r.awayTeam,
    homeScore: r.homeScore,
    awayScore: r.awayScore,
    status: r.status,
    kickoffAt: r.kickoffAt.toISOString(),
  }));

  return leagueSlug ? mapped.filter((m) => m.leagueSlug === leagueSlug) : mapped;
}

export async function getStandings(leagueSlug = "premier-league"): Promise<StandingRow[]> {
  const db = getDb();
  if (!db) return [];

  const rows = await db
    .select({ payloadJson: schema.standingsCache.payloadJson })
    .from(schema.standingsCache)
    .innerJoin(schema.leagues, eq(schema.standingsCache.leagueId, schema.leagues.id))
    .where(eq(schema.leagues.slug, leagueSlug))
    .limit(1);

  return rows[0]?.payloadJson ?? [];
}

function mapEspnState(state?: string): "SCHEDULED" | "LIVE" | "FINISHED" {
  if (state === "in") return "LIVE";
  if (state === "post") return "FINISHED";
  return "SCHEDULED";
}

export async function syncLeaguesAndMatches(): Promise<{
  synced: boolean;
  matchesUpdated: number;
  standingsUpdated: number;
}> {
  const db = getDb();
  if (!db) {
    return { synced: false, matchesUpdated: 0, standingsUpdated: 0 };
  }

  const leagues = await db.select().from(schema.leagues);
  let matchesUpdated = 0;
  let standingsUpdated = 0;

  for (const league of leagues) {
    if (!league.externalApiId) continue;

    // 1. Real Scoreboard from ESPN Public API
    try {
      const sbRes = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.externalApiId}/scoreboard`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (sbRes.ok) {
        const sbData = (await sbRes.json()) as {
          events?: Array<{
            id: string;
            date: string;
            status?: { type?: { state?: string } };
            competitions?: Array<{
              competitors?: Array<{
                homeAway?: string;
                score?: string;
                team?: { shortDisplayName?: string; displayName?: string };
              }>;
            }>;
          }>;
        };

        for (const ev of (sbData.events ?? []).slice(0, 10)) {
          const comp = ev.competitions?.[0];
          const home = comp?.competitors?.find((c) => c.homeAway === "home");
          const away = comp?.competitors?.find((c) => c.homeAway === "away");
          if (!home || !away) continue;

          const status = mapEspnState(ev.status?.type?.state);
          const homeScore = status === "SCHEDULED" ? null : Number(home.score ?? 0);
          const awayScore = status === "SCHEDULED" ? null : Number(away.score ?? 0);

          await db
            .insert(schema.matchesCache)
            .values({
              leagueId: league.id,
              externalMatchId: `espn-${ev.id}`,
              homeTeam: home.team?.shortDisplayName ?? home.team?.displayName ?? "Home",
              awayTeam: away.team?.shortDisplayName ?? away.team?.displayName ?? "Away",
              homeScore: Number.isFinite(homeScore) ? homeScore : null,
              awayScore: Number.isFinite(awayScore) ? awayScore : null,
              status,
              kickoffAt: new Date(ev.date),
            })
            .onConflictDoUpdate({
              target: schema.matchesCache.externalMatchId,
              set: {
                homeScore: Number.isFinite(homeScore) ? homeScore : null,
                awayScore: Number.isFinite(awayScore) ? awayScore : null,
                status,
                updatedAt: new Date(),
              },
            });
          matchesUpdated += 1;
        }
      }
    } catch {
      // Keep existing cache on individual competition failure
    }

    // 2. Real Standings from ESPN Public API
    try {
      const stRes = await fetch(
        `https://site.api.espn.com/apis/v2/sports/soccer/${league.externalApiId}/standings`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (stRes.ok) {
        const stData = (await stRes.json()) as {
          children?: Array<{
            standings?: {
              entries?: Array<{
                team?: { shortDisplayName?: string; displayName?: string };
                stats?: Array<{ name?: string; value?: number }>;
              }>;
            };
          }>;
        };
        const entries = stData.children?.[0]?.standings?.entries ?? [];
        if (entries.length > 0) {
          const payload: StandingRow[] = entries.map((entry, idx) => {
            const stat = (name: string) =>
              entry.stats?.find((s) => s.name === name)?.value ?? 0;
            return {
              position: stat("rank") || idx + 1,
              team: entry.team?.shortDisplayName ?? entry.team?.displayName ?? "Club",
              played: stat("gamesPlayed"),
              won: stat("wins"),
              draw: stat("ties"),
              lost: stat("losses"),
              goalDiff: stat("pointDifferential"),
              points: stat("points"),
            };
          });

          await db
            .insert(schema.standingsCache)
            .values({ leagueId: league.id, season: "2026", payloadJson: payload })
            .onConflictDoUpdate({
              target: [schema.standingsCache.leagueId, schema.standingsCache.season],
              set: { payloadJson: payload, updatedAt: new Date() },
            });
          standingsUpdated += 1;
        }
      }
    } catch {
      // Keep existing cache on individual competition failure
    }
  }

  await db.insert(schema.cronLogs).values({
    jobName: "sync_matches",
    status: "success",
    itemsProcessed: matchesUpdated + standingsUpdated,
  });

  return { synced: true, matchesUpdated, standingsUpdated };
}
