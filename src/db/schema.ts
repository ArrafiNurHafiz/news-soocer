import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  image: text("image"),
  role: text("role").$type<"ADMIN" | "EDITOR" | "USER">().notNull().default("USER"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const leagues = pgTable(
  "leagues",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    country: text("country").notNull(),
    externalApiId: text("external_api_id"),
    logoUrl: text("logo_url"),
  },
  (t) => [uniqueIndex("leagues_slug_idx").on(t.slug)]
);

export const clubs = pgTable(
  "clubs",
  {
    id: serial("id").primaryKey(),
    leagueId: integer("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    logoUrl: text("logo_url"),
  },
  (t) => [uniqueIndex("clubs_slug_idx").on(t.slug), index("clubs_league_idx").on(t.leagueId)]
);

export const rssSources = pgTable("rss_sources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  feedUrl: text("feed_url").notNull().unique(),
  defaultLeagueId: integer("default_league_id").references(() => leagues.id, {
    onDelete: "set null",
  }),
  autoPublish: boolean("auto_publish").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  lastFetchedAt: timestamp("last_fetched_at", { withTimezone: true }),
});

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull(),
    content: text("content").notNull(),
    imageUrl: text("image_url"),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    sourceUrlHash: text("source_url_hash").notNull(),
    leagueId: integer("league_id").references(() => leagues.id, { onDelete: "set null" }),
    authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
    status: text("status")
      .$type<"draft" | "published" | "archived">()
      .notNull()
      .default("published"),
    isHeadline: boolean("is_headline").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("articles_slug_idx").on(t.slug),
    uniqueIndex("articles_source_hash_idx").on(t.sourceUrlHash),
    index("articles_league_idx").on(t.leagueId),
    index("articles_published_idx").on(t.publishedAt),
  ]
);

export const comments = pgTable(
  "comments",
  {
    id: serial("id").primaryKey(),
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    status: text("status").$type<"visible" | "hidden">().notNull().default("visible"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("comments_article_idx").on(t.articleId)]
);

export const matchesCache = pgTable(
  "matches_cache",
  {
    id: serial("id").primaryKey(),
    leagueId: integer("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    externalMatchId: text("external_match_id").notNull(),
    homeTeam: text("home_team").notNull(),
    awayTeam: text("away_team").notNull(),
    homeScore: integer("home_score"),
    awayScore: integer("away_score"),
    status: text("status").$type<"SCHEDULED" | "LIVE" | "FINISHED">().notNull().default("SCHEDULED"),
    kickoffAt: timestamp("kickoff_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("matches_external_idx").on(t.externalMatchId),
    index("matches_league_kickoff_idx").on(t.leagueId, t.kickoffAt),
  ]
);

export interface StandingRow {
  position: number;
  team: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalDiff: number;
  points: number;
}

export const standingsCache = pgTable(
  "standings_cache",
  {
    id: serial("id").primaryKey(),
    leagueId: integer("league_id")
      .notNull()
      .references(() => leagues.id, { onDelete: "cascade" }),
    season: text("season").notNull(),
    payloadJson: jsonb("payload_json").$type<StandingRow[]>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("standings_league_season_idx").on(t.leagueId, t.season)]
);

export const cronLogs = pgTable("cron_logs", {
  id: serial("id").primaryKey(),
  jobName: text("job_name").notNull(),
  status: text("status").$type<"success" | "partial" | "failed">().notNull(),
  itemsProcessed: integer("items_processed").notNull().default(0),
  errorMessage: text("error_message"),
  executedAt: timestamp("executed_at", { withTimezone: true }).notNull().defaultNow(),
});
