import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { StandingRow } from "@/db/schema";
import { SEED_MATCHES, SEED_STANDINGS } from "@/db/seed-data";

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
  if (!db) {
    return leagueSlug
      ? SEED_MATCHES.filter((m) => m.leagueSlug === leagueSlug)
      : SEED_MATCHES;
  }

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
    .orderBy(asc(schema.matchesCache.kickoffAt))
    .limit(30);

  if (rows.length === 0) {
    return leagueSlug
      ? SEED_MATCHES.filter((m) => m.leagueSlug === leagueSlug)
      : SEED_MATCHES;
  }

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

export async function getStandings(leagueSlug = "liga-1-indonesia"): Promise<StandingRow[]> {
  const db = getDb();
  if (!db) {
    return SEED_STANDINGS[leagueSlug] ?? SEED_STANDINGS["liga-1-indonesia"] ?? [];
  }

  const rows = await db
    .select({ payloadJson: schema.standingsCache.payloadJson })
    .from(schema.standingsCache)
    .innerJoin(schema.leagues, eq(schema.standingsCache.leagueId, schema.leagues.id))
    .where(eq(schema.leagues.slug, leagueSlug))
    .limit(1);

  if (!rows[0]) {
    return SEED_STANDINGS[leagueSlug] ?? SEED_STANDINGS["liga-1-indonesia"] ?? [];
  }
  return rows[0].payloadJson;
}

export async function syncLeaguesAndMatches(): Promise<{
  synced: boolean;
  message: string;
}> {
  const db = getDb();
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!db) {
    return { synced: false, message: "DATABASE_URL not configured" };
  }
  if (!apiKey) {
    await db.insert(schema.cronLogs).values({
      jobName: "sync_matches",
      status: "partial",
      itemsProcessed: 0,
      errorMessage: "FOOTBALL_DATA_API_KEY not set; using cached/seed data",
    });
    return { synced: false, message: "FOOTBALL_DATA_API_KEY not set" };
  }

  const leagues = await db.select().from(schema.leagues);
  let updated = 0;

  for (const league of leagues) {
    if (!league.externalApiId || league.externalApiId.startsWith("id-")) continue;
    try {
      const res = await fetch(
        `https://api.football-data.org/v4/competitions/${league.externalApiId}/standings`,
        {
          headers: { "X-Auth-Token": apiKey },
          signal: AbortSignal.timeout(5000),
        }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as {
        season?: { startDate?: string };
        standings?: Array<{
          type?: string;
          table?: Array<{
            position: number;
            team: { name: string };
            playedGames: number;
            won: number;
            draw: number;
            lost: number;
            goalDifference: number;
            points: number;
          }>;
        }>;
      };
      const totalTable = data.standings?.find((s) => s.type === "TOTAL")?.table;
      if (!totalTable) continue;

      const payload: StandingRow[] = totalTable.map((row) => ({
        position: row.position,
        team: row.team.name,
        played: row.playedGames,
        won: row.won,
        draw: row.draw,
        lost: row.lost,
        goalDiff: row.goalDifference,
        points: row.points,
      }));
      const season = data.season?.startDate?.slice(0, 4) ?? "2026";

      await db
        .insert(schema.standingsCache)
        .values({ leagueId: league.id, season, payloadJson: payload })
        .onConflictDoUpdate({
          target: [schema.standingsCache.leagueId, schema.standingsCache.season],
          set: { payloadJson: payload, updatedAt: new Date() },
        });
      updated += 1;
    } catch {
      // Keep existing cache on individual competition failure
    }
  }

  await db.insert(schema.cronLogs).values({
    jobName: "sync_matches",
    status: "success",
    itemsProcessed: updated,
  });

  return { synced: true, message: `Updated ${updated} league standings` };
}
