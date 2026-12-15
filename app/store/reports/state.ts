import { ref } from "vue";

export interface AdminScopeFilter {
  seasonId?: number | null;
  ageCategoryId?: number | null;
  seriesId?: number | null;
  editionId?: number | null;
  organizationId?: number | null;
  teamId?: number | null;
  dateFrom?: string | null;
  dateTo?: string | null;
}

export interface DerivedStatTotals {
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  points: number;
  fgm: number;
  fga: number;
  trb: number;
  fgPct: number | null;
  fg2Pct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
  eff: number;
}

export interface PerGameStatAverages {
  points: number;
  fgm: number;
  fga: number;
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  trb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  eff: number;
}

export interface TeamAggregateStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPct: number | null;
  forfeitLosses: number;
  pointsFor: number;
  pointsAgainst: number;
  ppgFor: number;
  ppgAgainst: number;
  pointDiff: number;
  boxScoreGames: number;
  totals: DerivedStatTotals;
  perGame: PerGameStatAverages;
}

export type ReportDisplayMode = "perGame" | "total";

export interface AdminPlayerReportRow {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  positions: string[];
  team: { id: number; name: string; logoUrl: string | null } | null;
  organization: { id: number; name: string } | null;
  ageCategory: { id: number; name: string } | null;
  gamesPlayed: number;
  gamesStarted: number;
  totals: DerivedStatTotals;
  perGame: PerGameStatAverages;
}

export interface PlayerGameLogItem {
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  scheduledTime: string | null;
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  isHome: boolean;
  teamScore: number | null;
  opponentScore: number | null;
  result: "W" | "L" | null;
  league: {
    seriesId: number;
    seriesName: string;
    editionId: number;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  isStarter: boolean;
  stats: DerivedStatTotals;
}

export interface AdminTeamReportRow {
  teamId: number;
  name: string;
  logoUrl: string | null;
  status: string;
  organization: { id: number; name: string };
  ageCategory: { id: number; name: string } | null;
  summary: TeamAggregateStats;
}

export interface AdminTeamDetailReport {
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    status: string;
    organization: { id: number; name: string; logoUrl: string | null };
    ageCategory: { id: number; name: string } | null;
  };
  summary: TeamAggregateStats;
  players: AdminPlayerReportRow[];
  games: {
    gameId: number;
    leagueEditionId: number;
    status: string;
    resultType: string | null;
    scheduledDate: string | null;
    scheduledTime: string | null;
    isHome: boolean;
    teamScore: number | null;
    opponentScore: number | null;
    result: "W" | "L" | null;
    opponent: { id: number; name: string; logoUrl: string | null };
    league: {
      seriesId: number;
      seriesName: string;
      ageCategory: { id: number; name: string };
      season: { id: number; name: string };
    };
  }[];
}

export interface SingleGamePlayerRecord {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  value: number;
}

export interface SingleGameMatchRecord {
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  scheduledTime: string | null;
  homeTeam: { id: number; name: string; logoUrl: string | null };
  awayTeam: { id: number; name: string; logoUrl: string | null };
  homeScore: number;
  awayScore: number;
  totalPoints: number;
  margin: number;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
}

export interface SingleGameTeamRecord {
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  teamScore: number | null;
  opponentScore: number | null;
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  value: number;
}

export interface RecordsReportResult {
  playerHighs: {
    mostPoints: SingleGamePlayerRecord | null;
    mostRebounds: SingleGamePlayerRecord | null;
    mostAssists: SingleGamePlayerRecord | null;
    mostSteals: SingleGamePlayerRecord | null;
    mostBlocks: SingleGamePlayerRecord | null;
    mostThreePointers: SingleGamePlayerRecord | null;
    highestEfficiency: SingleGamePlayerRecord | null;
  };
  gameHighs: {
    highestScoringGame: SingleGameMatchRecord | null;
    closestGame: SingleGameMatchRecord | null;
    largestMarginGame: SingleGameMatchRecord | null;
    mostTeamRebounds: SingleGameTeamRecord | null;
  };
}

export interface AdminCompetitionsReport {
  gamesSummary: {
    total: number;
    scheduled: number;
    live: number;
    finished: number;
    finishedNormal: number;
    finishedForfeit: number;
    canceled: number;
    completionPct: number | null;
  };
  scoringSummary: {
    totalPointsScored: number;
    avgTotalPointsPerGame: number;
    avgWinningMargin: number;
    avgFgPct: number | null;
    avgFg3Pct: number | null;
    avgFtPct: number | null;
  };
  editions: {
    editionId: number;
    status: string;
    series: { id: number; name: string; logoUrl: string | null };
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
    teamsCount: number;
    totalGames: number;
    scheduledGames: number;
    liveGames: number;
    finishedGames: number;
    forfeitGames: number;
    canceledGames: number;
  }[];
  records: RecordsReportResult;
}

export interface AdminOrganizationReportRow {
  organizationId: number;
  name: string;
  logoUrl: string | null;
  city: string | null;
  status: string;
  activeTeamsCount: number;
  editionsCount: number;
  playersCount: number;
  coachesCount: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  forfeitLosses: number;
  winPct: number | null;
}

export interface AuditGameItem {
  gameId: number;
  leagueEditionId: number;
  status: string;
  resultType: string | null;
  scheduledDate: string | null;
  scheduledTime: string | null;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { id: number; name: string; logoUrl: string | null };
  awayTeam: { id: number; name: string; logoUrl: string | null };
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
}

export interface AuditScoreMismatchItem extends AuditGameItem {
  homeStatsPoints: number;
  awayStatsPoints: number;
}

export interface AuditForfeitItem extends AuditGameItem {
  forfeitTeam: { id: number; name: string } | null;
}

export interface AuditHighFoulPlayerItem {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  team: { id: number; name: string } | null;
  gamesPlayed: number;
  totalFouls: number;
  foulsPerGame: number;
}

export interface AdminAuditReport {
  summary: {
    finishedWithoutStatsCount: number;
    scoreMismatchesCount: number;
    overdueScheduledCount: number;
    forfeitsCount: number;
  };
  finishedWithoutStats: AuditGameItem[];
  scoreMismatches: AuditScoreMismatchItem[];
  overdueScheduled: AuditGameItem[];
  forfeits: AuditForfeitItem[];
  highFoulPlayers: AuditHighFoulPlayerItem[];
}

export interface AdminDashboardReport {
  activeSeason: { id: number; name: string } | null;
  overview: {
    activeOrganizationsCount: number;
    activeTeamsCount: number;
    activePlayersCount: number;
    activeCoachesCount: number;
    openEditionsCount: number;
    registrationEditionsCount: number;
    liveGamesCount: number;
    finishedGamesInActiveSeason: number;
  };
  auditAlerts: {
    finishedWithoutStatsCount: number;
    scoreMismatchesCount: number;
    overdueScheduledCount: number;
    forfeitsCount: number;
  };
  todayGames: AuditGameItem[];
  games: {
    live: AuditGameItem[];
    upcoming: AuditGameItem[];
    finished: AuditGameItem[];
  };
}

export function useReportsState() {
  const dashboard = ref<AdminDashboardReport | null>(null);
  const dashboardLoading = ref(false);

  const playersList = ref<AdminPlayerReportRow[]>([]);
  const playersTotal = ref(0);
  const playersMode = ref<ReportDisplayMode>("perGame");
  const playersLoading = ref(false);

  const playerGameLog = ref<PlayerGameLogItem[]>([]);
  const playerGameLogTotal = ref(0);
  const playerGameLogLoading = ref(false);

  const teamsList = ref<AdminTeamReportRow[]>([]);
  const teamsTotal = ref(0);
  const teamsMode = ref<ReportDisplayMode>("perGame");
  const teamsLoading = ref(false);

  const teamDetail = ref<AdminTeamDetailReport | null>(null);
  const teamDetailLoading = ref(false);

  const competitionsReport = ref<AdminCompetitionsReport | null>(null);
  const competitionsLoading = ref(false);

  const organizationsList = ref<AdminOrganizationReportRow[]>([]);
  const organizationsTotal = ref(0);
  const organizationsLoading = ref(false);

  const auditReport = ref<AdminAuditReport | null>(null);
  const auditLoading = ref(false);

  return {
    dashboard,
    dashboardLoading,
    playersList,
    playersTotal,
    playersMode,
    playersLoading,
    playerGameLog,
    playerGameLogTotal,
    playerGameLogLoading,
    teamsList,
    teamsTotal,
    teamsMode,
    teamsLoading,
    teamDetail,
    teamDetailLoading,
    competitionsReport,
    competitionsLoading,
    organizationsList,
    organizationsTotal,
    organizationsLoading,
    auditReport,
    auditLoading,
  };
}
