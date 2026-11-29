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

const ESPN_CODE_MAP: Record<string, string> = {
  PL: "eng.1",
  PD: "esp.1",
  SA: "ita.1",
  BL1: "ger.1",
  FL1: "fra.1",
  CL: "uefa.champions",
  BSA: "bra.1",
  "idn.1": "idn.1",
};

const TEN_MINUTES_MS = 10 * 60 * 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
    .limit(60);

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
    .orderBy(desc(schema.standingsCache.updatedAt))
    .limit(1);

  return rows[0]?.payloadJson ?? [];
}

function mapFootballDataStatus(status?: string): "SCHEDULED" | "LIVE" | "FINISHED" {
  if (status === "IN_PLAY" || status === "PAUSED") return "LIVE";
  if (status === "FINISHED") return "FINISHED";
  return "SCHEDULED";
}

function mapEspnState(state?: string): "SCHEDULED" | "LIVE" | "FINISHED" {
  if (state === "in") return "LIVE";
  if (state === "post") return "FINISHED";
  return "SCHEDULED";
}

export async function syncLeaguesAndMatches(): Promise<{
  synced: boolean;
  source: "football-data.org" | "espn-public" | "mixed";
  competitionsSynced: number;
  skippedFresh: number;
  matchesUpdated: number;
  standingsUpdated: number;
}> {
  const db = getDb();
  if (!db) {
    return {
      synced: false,
      source: "football-data.org",
      competitionsSynced: 0,
      skippedFresh: 0,
      matchesUpdated: 0,
      standingsUpdated: 0,
    };
  }

  const fdApiKey = process.env.FOOTBALL_DATA_API_KEY;
  const leagues = await db.select().from(schema.leagues);

  let competitionsSynced = 0;
  let skippedFresh = 0;
  let matchesUpdated = 0;
  let standingsUpdated = 0;
  let usedFd = false;
  let usedEspn = false;

  const now = Date.now();
  const dateFrom = new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const dateTo = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  for (const league of leagues) {
    const code = league.externalApiId;
    if (!code) continue;

    // Rate-limit guard: skip if updated < 10 minutes ago
    const latestStanding = await db
      .select({ updatedAt: schema.standingsCache.updatedAt })
      .from(schema.standingsCache)
      .where(eq(schema.standingsCache.leagueId, league.id))
      .orderBy(desc(schema.standingsCache.updatedAt))
      .limit(1);

    if (
      latestStanding[0] &&
      now - latestStanding[0].updatedAt.getTime() < TEN_MINUTES_MS
    ) {
      skippedFresh += 1;
      continue;
    }

    let leagueUpdated = false;

    // Primary: football-data.org v4 for supported competition codes
    if (fdApiKey && !code.includes(".")) {
      try {
        const stRes = await fetch(
          `https://api.football-data.org/v4/competitions/${code}/standings`,
          {
            headers: { "X-Auth-Token": fdApiKey },
            signal: AbortSignal.timeout(6000),
          }
        );

        if (stRes.ok) {
          usedFd = true;
          const data = (await stRes.json()) as {
            season?: { startDate?: string };
            standings?: Array<{
              type?: string;
              table?: Array<{
                position: number;
                team: { shortName?: string; name: string };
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
          if (totalTable && totalTable.length > 0) {
            const payload: StandingRow[] = totalTable.map((row) => ({
              position: row.position,
              team: row.team.shortName ?? row.team.name,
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
            standingsUpdated += 1;
            leagueUpdated = true;
          }
        }

        // Polite delay for 10 req/min free tier
        await sleep(1200);

        const mRes = await fetch(
          `https://api.football-data.org/v4/competitions/${code}/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
          {
            headers: { "X-Auth-Token": fdApiKey },
            signal: AbortSignal.timeout(6000),
          }
        );

        if (mRes.ok) {
          usedFd = true;
          const mData = (await mRes.json()) as {
            matches?: Array<{
              id: number;
              utcDate: string;
              status: string;
              homeTeam: { shortName?: string; name: string };
              awayTeam: { shortName?: string; name: string };
              score?: { fullTime?: { home: number | null; away: number | null } };
            }>;
          };
          for (const m of (mData.matches ?? []).slice(0, 20)) {
            const status = mapFootballDataStatus(m.status);
            await db
              .insert(schema.matchesCache)
              .values({
                leagueId: league.id,
                externalMatchId: `fd-${m.id}`,
                homeTeam: m.homeTeam.shortName ?? m.homeTeam.name,
                awayTeam: m.awayTeam.shortName ?? m.awayTeam.name,
                homeScore: m.score?.fullTime?.home ?? null,
                awayScore: m.score?.fullTime?.away ?? null,
                status,
                kickoffAt: new Date(m.utcDate),
              })
              .onConflictDoUpdate({
                target: schema.matchesCache.externalMatchId,
                set: {
                  homeScore: m.score?.fullTime?.home ?? null,
                  awayScore: m.score?.fullTime?.away ?? null,
                  status,
                  kickoffAt: new Date(m.utcDate),
                  updatedAt: new Date(),
                },
              });
            matchesUpdated += 1;
            leagueUpdated = true;
          }
        }

        await sleep(1200);
      } catch {
        // Fallback below if needed
      }
    }

    // Alternative/Fallback: ESPN Public Soccer API (for idn.1 or when FOOTBALL_DATA_API_KEY is unset)
    const espnCode = ESPN_CODE_MAP[code];
    if (!leagueUpdated && espnCode) {
      try {
        const sbRes = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/soccer/${espnCode}/scoreboard`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (sbRes.ok) {
          usedEspn = true;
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
          for (const ev of (sbData.events ?? []).slice(0, 12)) {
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
            leagueUpdated = true;
          }
        }

        const stRes = await fetch(
          `https://site.api.espn.com/apis/v2/sports/soccer/${espnCode}/standings`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (stRes.ok) {
          usedEspn = true;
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
            leagueUpdated = true;
          }
        }
      } catch {
        // Keep existing cache on error
      }
    }

    if (leagueUpdated) {
      competitionsSynced += 1;
    }
  }

  await db.insert(schema.cronLogs).values({
    jobName: "sync_matches",
    status: "success",
    itemsProcessed: matchesUpdated + standingsUpdated,
  });

  const source =
    usedFd && usedEspn ? "mixed" : usedFd ? "football-data.org" : "espn-public";

  return {
    synced: true,
    source,
    competitionsSynced,
    skippedFresh,
    matchesUpdated,
    standingsUpdated,
  };
}
