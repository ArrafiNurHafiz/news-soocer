export interface LeagueDefinition {
  id: number;
  name: string;
  slug: string;
  country: string;
  externalApiId: string;
}

export const REAL_LEAGUES: LeagueDefinition[] = [
  { id: 1, name: "Liga 1 Indonesia", slug: "liga-1-indonesia", country: "Indonesia", externalApiId: "idn.1" },
  { id: 2, name: "Premier League", slug: "premier-league", country: "Inggris", externalApiId: "PL" },
  { id: 3, name: "La Liga", slug: "la-liga", country: "Spanyol", externalApiId: "PD" },
  { id: 4, name: "Serie A", slug: "serie-a", country: "Italia", externalApiId: "SA" },
  { id: 5, name: "Bundesliga", slug: "bundesliga", country: "Jerman", externalApiId: "BL1" },
  { id: 6, name: "Ligue 1", slug: "ligue-1", country: "Prancis", externalApiId: "FL1" },
  { id: 7, name: "Champions League", slug: "champions-league", country: "Eropa", externalApiId: "CL" },
  { id: 8, name: "Brasileirão", slug: "brasileirao", country: "Brasil", externalApiId: "BSA" },
];
