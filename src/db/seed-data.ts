export interface LeagueDefinition {
  id: number;
  name: string;
  slug: string;
  country: string;
  externalApiId: string;
}

export const REAL_LEAGUES: LeagueDefinition[] = [
  { id: 1, name: "Liga 1 Indonesia", slug: "liga-1-indonesia", country: "Indonesia", externalApiId: "idn.1" },
  { id: 2, name: "Premier League", slug: "premier-league", country: "Inggris", externalApiId: "eng.1" },
  { id: 3, name: "La Liga", slug: "la-liga", country: "Spanyol", externalApiId: "esp.1" },
  { id: 4, name: "Serie A", slug: "serie-a", country: "Italia", externalApiId: "ita.1" },
  { id: 5, name: "Champions League", slug: "champions-league", country: "Eropa", externalApiId: "uefa.champions" },
];
