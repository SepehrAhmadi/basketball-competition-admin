export interface LeagueStatusOption {
  value: string;
  label: string;
}

export const LEAGUE_STATUS_OPTIONS: LeagueStatusOption[] = [
  { value: "INACTIVE", label: "غیرفعال" },
  { value: "REGISTRATION", label: "در حال ثبت‌نام" },
  { value: "ACTIVE", label: "در جریان" },
  { value: "FINISHED", label: "تمام‌شده" },
];

export function leagueStatusLabel(
  status: string | null | undefined,
  options?: LeagueStatusOption[],
): string {
  const source = options && options.length > 0 ? options : LEAGUE_STATUS_OPTIONS;
  return source.find((o) => o.value === status)?.label ?? status ?? "—";
}

export function leagueStatusColor(status: string | null | undefined): string {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "REGISTRATION":
      return "info";
    default:
      return "default";
  }
}
