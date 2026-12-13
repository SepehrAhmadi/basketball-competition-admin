import { ref } from "vue";

export type SelectOption<V = string> = {
  value: V;
  label: string;
};

export function useDropdownState() {
  const usersResult = ref<
    { value: number; label: string; roles: string[] }[]
  >([]);
  const rosterUsersResult = ref<
    {
      value: number;
      label: string;
      roles: string[];
      ageAdvisory?: {
        code: string;
        severity: "INFO" | "WARNING" | "BLOCKER";
        message: string;
        params: Record<string, string | number | boolean | null>;
      } | null;
    }[]
  >([]);
  const roles = ref<SelectOption[]>([]);
  const userStatuses = ref<SelectOption[]>([]);
  const seasonStatuses = ref<SelectOption[]>([]);
  const leagueSeriesStatuses = ref<SelectOption[]>([]);
  const leagueStatuses = ref<SelectOption[]>([]);
  const teamMemberRoles = ref<SelectOption[]>([]);
  const organizationStatuses = ref<SelectOption[]>([]);
  const organizationFilterStatuses = ref<SelectOption[]>([]);
  const teamStatuses = ref<SelectOption[]>([]);
  const teamFilterStatuses = ref<SelectOption[]>([]);
  const seasonsResult = ref<
    { value: number; label: string; isActive?: boolean }[]
  >([]);
  const ageCategoriesResult = ref<{ value: number; label: string }[]>([]);
  const organizationsResult = ref<
    { value: number; label: string; status?: string }[]
  >([]);
  const teamsResult = ref<
    { value: number; label: string; organizationId?: number; ageCategoryId?: number }[]
  >([]);
  const leaguesResult = ref<
    {
      value: number;
      label: string;
      status?: string;
      seasonId?: number;
      ageCategoryId?: number;
      seriesId?: number;
    }[]
  >([]);
  const leagueSeriesResult = ref<
    {
      value: number;
      label: string;
      ageCategoryId: number;
      status?: "ACTIVE" | "INACTIVE";
    }[]
  >([]);
  const leagueFormats = ref<SelectOption[]>([]);
  const groupRoundTypes = ref<SelectOption[]>([]);
  const leagueGroupsResult = ref<{ value: number; label: string }[]>([]);
  const leagueTeamsResult = ref<
    {
      value: number;
      label: string;
      organizationName: string | null;
      groupId: number | null;
    }[]
  >([]);
  const gameStatuses = ref<SelectOption[]>([]);
  const gameEventTypes = ref<
    { value: string; label: string; group: string; isAction: boolean }[]
  >([]);

  return {
    usersResult,
    rosterUsersResult,
    roles,
    userStatuses,
    seasonStatuses,
    leagueSeriesStatuses,
    leagueStatuses,
    teamMemberRoles,
    organizationStatuses,
    organizationFilterStatuses,
    teamStatuses,
    teamFilterStatuses,
    seasonsResult,
    ageCategoriesResult,
    organizationsResult,
    teamsResult,
    leaguesResult,
    leagueSeriesResult,
    leagueFormats,
    groupRoundTypes,
    leagueGroupsResult,
    leagueTeamsResult,
    gameStatuses,
    gameEventTypes,
  };
}
