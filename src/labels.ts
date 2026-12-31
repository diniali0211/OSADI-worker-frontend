// Plain-language names for the codes the backend uses.

export const ROLE_NAMES: Record<string, string> = {
  ADMIN: "Admin",
  OPS_MANAGER: "Operations Manager",
  HOSTEL_OFFICER: "Hostel Officer",
  HR_COMPLIANCE: "HR & Compliance Officer",
};

export const DUTIES: { code: string; label: string; ready: boolean }[] = [
  { code: "manage_users", label: "Add staff and give them roles", ready: true },
  { code: "manage_properties", label: "Set up hostels, rooms and beds", ready: false },
  { code: "check_in", label: "Check workers into beds", ready: false },
  { code: "start_move_out", label: "Start a move-out", ready: false },
  { code: "approve_move_out", label: "Approve move-outs started by others", ready: false },
  { code: "manage_workers", label: "Keep worker records, passports and permits", ready: false },
  { code: "manage_employers", label: "Manage client companies", ready: false },
  { code: "view_reports", label: "See the dashboard and reports", ready: false },
];

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
