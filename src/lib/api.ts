/**
 * Centralized API: paths and callable APIs.
 * Use LOGIN_API, GET_ME_API, LOGOUT_API in components instead of calling fetch directly.
 */
const base = "";

export const API = {
  auth: {
    login: `${base}/api/auth/login`,
    me: `${base}/api/auth/me`,
    logout: `${base}/api/auth/logout`,
  },
  manage: {
    changePassword: `${base}/api/manage/change-password`,
    setPassword: `${base}/api/manage/set-password`,
    internContact: `${base}/api/manage/intern-contact`,
  },
  contact: `${base}/api/contact`,
  interns: `${base}/api/interns`,
  charts: `${base}/api/charts`,
  companies: `${base}/api/companies`,
  presentations: `${base}/api/presentations`,
  services: `${base}/api/services`,
  users: `${base}/api/users`,
  classesRegistrants: `${base}/api/classes/registrants`,
  pastInterns: `${base}/api/past-interns`,
  archiveExportPastIntern: `${base}/api/archive/export-past-intern`,
  archiveExportPastInternAtn: `${base}/api/archive/export-past-intern-atn`,
  archiveExportInternDetails: `${base}/api/archive/export-intern-details`,
  archiveExportInternHours: `${base}/api/archive/export-intern-hours`,
  archiveExportWeeklyHours: `${base}/api/archive/export-weekly-hours`,
  archiveExportInternsWithoutReports: `${base}/api/archive/export-interns-without-reports`,
  archiveExportImpactTotals: `${base}/api/archive/export-impact-totals`,
  internsWithoutReports: `${base}/api/interns/without-reports`,
  internsWorkSchedules: `${base}/api/interns/work-schedules`,
  internsWorkSchedule: `${base}/api/interns/work-schedule`,
  internsWorkScheduleUpdate: `${base}/api/interns/work-schedule/update`,
  internsTodoList: `${base}/api/interns/todo-list`,
  internImpactTotals: `${base}/api/interns/impact-totals`,
  archiveExportInternSchedules: `${base}/api/archive/export-intern-schedules`,
  archiveExportInternTimesheet: `${base}/api/archive/export-intern-timesheet`,
  time: `${base}/api/time`,
  timeUpdate: `${base}/api/time/update`,
  applicants: `${base}/api/applicants`,
  apply: `${base}/api/apply`,
} as const;

const defaultFetchOptions: RequestInit = {
  credentials: "include",
  headers: { "Content-Type": "application/json" },
};

/** Call this to log in. Returns { ok, user, roles } on success or { ok: false, error } on failure. */
export async function LOGIN_API(credentials: {
  username: string;
  password: string;
  rememberMe?: boolean;
}): Promise<
  | { ok: true; user: { id: string; userName: string; firstName: string | null; lastName: string | null }; roles: string[] }
  | { ok: false; error: string }
> {
  const res = await fetch(API.auth.login, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(credentials),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error =
      res.status === 401 ? "Invalid username or password." : (data?.error as string) ?? "An error occurred. Please try again.";
    return { ok: false, error };
  }
  return { ok: true, user: data.user, roles: data.roles };
}

/** Call this to get the current user (requires session cookie). Includes hasPassword for Manage page. */
export async function GET_ME_API(): Promise<
  | { ok: true; user: { id: string; userName: string; firstName: string | null; lastName: string | null; email: string | null }; roles: string[]; hasPassword: boolean }
  | { ok: false; error: string }
> {
  const res = await fetch(API.auth.me, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: (data?.error as string) ?? "Unauthorized" };
  const hasPassword = Boolean((data as { hasPassword?: boolean }).hasPassword);
  return { ok: true, user: data.user, roles: data.roles, hasPassword };
}

/** Change password for current user. Body: { currentPassword, newPassword }. */
export async function CHANGE_PASSWORD_API(body: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(API.manage.changePassword, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to change password",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Set initial password for current user (when hasPassword is false). Body: { newPassword }. */
export async function SET_PASSWORD_API(body: {
  newPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(API.manage.setPassword, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to set password",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Submit intern help request. Body: { name, email, message }. Sends email to configured recipient. */
export async function SUBMIT_INTERN_CONTACT_API(body: {
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(API.manage.internContact, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to send message",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Submit public website contact form. Emails Ben, Morgan, and Susan (or CONTACT_FORM_TO_EMAILS). */
export async function SUBMIT_CONTACT_API(body: {
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  company?: string;
  services?: string;
  message: string;
  source?: string;
}): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(API.contact, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to send message",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Call this to log out. */
export async function LOGOUT_API(): Promise<{ ok: boolean }> {
  const res = await fetch(API.auth.logout, { ...defaultFetchOptions, method: "POST" });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && (data?.ok === true) };
}

/** Submit internship application (guests only; API returns 403 if a session is present). Sends FormData (multipart) with resume file. */
export async function SUBMIT_APPLICATION_API(formData: FormData): Promise<
  | { ok: true; firstName: string }
  | { ok: false; error: string; errors?: Record<string, string> }
> {
  const res = await fetch(API.apply, {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "An error occurred. Please try again.",
      errors: data?.errors as Record<string, string> | undefined,
    };
  }
  return { ok: true, firstName: data.firstName };
}

/** Chart data: 2D array, first row = headers, rest = [label, number]. */
export type ChartData = (string | number)[][];

export type ChartsResponse = {
  pastInternsByMajorData: ChartData;
  internsByMajorData: ChartData;
  pastInternsByCompanyData: ChartData;
  internsByCompanyData: ChartData;
  pastHrsByCompanyData: ChartData;
  hrsByCompanyData: ChartData;
};

/** Call this to get all chart datasets (requires admin, IT, or staff). */
export async function GET_CHARTS_API(): Promise<
  | { ok: true; data: ChartsResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.charts, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load charts",
      status: res.status,
    };
  }
  return { ok: true, data: data as ChartsResponse };
}

/** Presentation item from DB (for accordion sections and tables). */
export type PresentationItem = {
  id: string;
  name: string;
  semester: string;
  semesterLabel: string;
  uploadDate: string;
  uploader: string;
  company: string;
};

/** Call this to get all presentations ordered by Semester desc (distinct semesters = accordion sections). */
export async function GET_PRESENTATIONS_API(): Promise<
  | { ok: true; presentations: PresentationItem[] }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.presentations, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load presentations",
      status: res.status,
    };
  }
  return { ok: true, presentations: data as PresentationItem[] };
}

/** Professional Services (projects) item: accordion rows grouped by Season. */
export type ServiceItem = {
  id: number;
  typeOfService: string;
  companyAbbreviation: string;
  staffMember: string;
  startDate: string;
  completed: boolean;
  certificate: boolean;
  season: string;
};

/** Call this to get all services ordered by StartDate desc (distinct Season = accordion titles). */
export async function GET_SERVICES_API(): Promise<
  | { ok: true; services: ServiceItem[] }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.services, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load services",
      status: res.status,
    };
  }
  return { ok: true, services: data as ServiceItem[] };
}

/** Class registrant row (all ClassRegs, order determined by sortBy on API). */
export type ClassRegItem = {
  id: number;
  dateApplied: string;
  class: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
};

/** Call this to get class registrants. sortBy: "Class" | "Company" | "LastName" or omit for recent (DateApplied desc). */
export async function GET_CLASS_REGISTRANTS_API(sortBy?: string): Promise<
  | { ok: true; registrants: ClassRegItem[] }
  | { ok: false; error: string; status?: number }
> {
  const url = sortBy
    ? `${API.classesRegistrants}?${new URLSearchParams({ sortBy }).toString()}`
    : API.classesRegistrants;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load class registrants",
      status: res.status,
    };
  }
  return { ok: true, registrants: data as ClassRegItem[] };
}

/** Applicant row for Internship Applicants table. */
export type ApplicantItem = {
  id: number;
  interviewStatus: boolean;
  callBack: boolean;
  callBackDate: string;
  prevIntern: boolean;
  note: string | null;
  firstName: string | null;
  validEmp: boolean;
  dateApplied: string;
  lastName: string | null;
  major: string | null;
  school: string | null;
  level: string | null;
  gradDate: string;
  skills: string | null;
  foreignLanguage: string | null;
  resumeId: string | null;
};

/** Applicant row for Search Results table (includes semester, city, minor, email). */
export type ApplicantSearchItem = ApplicantItem & {
  semester: string | null;
  city: string | null;
  minor: string | null;
  email: string | null;
};

/** Call this to get applicants. sortBy: symbol|level|major|name|recent|school|graddate (default recent). Removes GradDate < today before loading. */
export async function GET_APPLICANTS_API(sortBy?: string): Promise<
  | { ok: true; applicants: ApplicantItem[]; sortBy: string }
  | { ok: false; error: string; status?: number }
> {
  const url = sortBy
    ? `${API.applicants}?${new URLSearchParams({ sortBy }).toString()}`
    : API.applicants;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load applicants",
      status: res.status,
    };
  }
  return {
    ok: true,
    applicants: (data as { applicants: ApplicantItem[] }).applicants,
    sortBy: (data as { sortBy: string }).sortBy,
  };
}

/** Search applicants by optional criteria. Params: firstName, lastName, major, minor, level, semester, city, foreignLanguage, skills, gradMonth (05|08|12), gradYear. */
export async function GET_APPLICANTS_SEARCH_API(params: {
  firstName?: string;
  lastName?: string;
  school?: string;
  major?: string;
  minor?: string;
  level?: string;
  semester?: string;
  city?: string;
  foreignLanguage?: string;
  skills?: string;
  gradMonth?: string;
  gradYear?: string;
}): Promise<
  | { ok: true; applicants: ApplicantSearchItem[]; count: number }
  | { ok: false; error: string; status?: number }
> {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v != null && String(v).trim() !== "") q.set(k, String(v).trim());
  });
  const url = `${API.applicants}/search${q.toString() ? `?${q.toString()}` : ""}`;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Search failed",
      status: res.status,
    };
  }
  const payload = data as { applicants: ApplicantSearchItem[]; count: number };
  return {
    ok: true,
    applicants: payload.applicants ?? [],
    count: payload.count ?? 0,
  };
}

/** Single applicant for Edit form (editable + display-only fields). */
export type ApplicantEditItem = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  school: string;
  major: string;
  minor: string;
  comment: string;
  note: string;
  interviewStatus: boolean;
  callBack: boolean;
  callBackDate: string;
  validEmp: boolean;
  prevIntern: boolean;
  dateApplied: string;
  phone: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  foreignLanguage: string;
  birmingham: boolean;
  huntsville: boolean;
  mobile: boolean;
  montgomery: boolean;
  tuscaloosa: boolean;
  semester: string;
  level: string;
  gradDate: string;
  contactName: string;
  contactRelationship: string;
  contactPhone: string;
  hearAboutUs: string;
  preference: string;
  skills: string;
  annistonGadsden: boolean;
  dothan: boolean;
  blueSprings: boolean;
  resumeId: string | null;
};

export async function GET_APPLICANT_API(id: number): Promise<
  | { ok: true; applicant: ApplicantEditItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.applicants}/${id}`, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load applicant",
      status: res.status,
    };
  }
  return { ok: true, applicant: data as ApplicantEditItem };
}

export async function UPDATE_APPLICANT_API(
  id: number,
  body: {
    firstName: string;
    lastName: string;
    email: string;
    school: string;
    major: string;
    minor: string;
    comment: string;
    note: string;
    interviewStatus: boolean;
    callBack: boolean;
    validEmp: boolean;
    prevIntern: boolean;
  }
): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(`${API.applicants}/${id}`, {
    ...defaultFetchOptions,
    method: "PUT",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update applicant",
      status: res.status,
    };
  }
  return { ok: true };
}

/** PATCH: update applicant Comment only (e.g. from Details Employment accordion). */
export async function UPDATE_APPLICANT_COMMENT_API(
  id: number,
  comment: string
): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(`${API.applicants}/${id}/comment`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ comment }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update comment",
      status: res.status,
    };
  }
  return { ok: true };
}

/** PATCH: update applicant Note only (e.g. from Details Employment accordion). */
export async function UPDATE_APPLICANT_NOTE_API(
  id: number,
  note: string
): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(`${API.applicants}/${id}/note`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ note }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update note",
      status: res.status,
    };
  }
  return { ok: true };
}

/** DELETE: remove applicant permanently (admin, IT only). */
export async function DELETE_APPLICANT_API(id: number): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.applicants}/${id}`, {
    ...defaultFetchOptions,
    method: "DELETE",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete applicant",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Promote applicant to intern (admin, IT only). Creates user + intern, deletes applicant. */
export async function PROMOTE_APPLICANT_API(
  id: number,
  body: {
    cwid: string;
    companyId: number;
    wage: number;
    semesterSeason: string;
    semesterYear: string;
  }
): Promise<
  | {
      ok: true;
      userName: string;
      temporaryPassword: string;
      emailSent: boolean;
      emailError?: string;
    }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.applicants}/${id}/promote`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to promote applicant",
      status: res.status,
    };
  }
  const userName = (data as { userName?: string }).userName;
  const temporaryPassword = (data as { temporaryPassword?: string }).temporaryPassword;
  if (typeof userName !== "string" || typeof temporaryPassword !== "string") {
    return {
      ok: false,
      error: "Invalid response from server",
      status: res.status,
    };
  }
  return {
    ok: true,
    userName,
    temporaryPassword,
    emailSent: Boolean((data as { emailSent?: boolean }).emailSent),
    emailError:
      typeof (data as { emailError?: unknown }).emailError === "string"
        ? (data as { emailError: string }).emailError
        : undefined,
  };
}

/** Upload resume file for applicant (admin, IT, staff). POST JSON with base64 file data. */
export async function UPDATE_APPLICANT_RESUME_API(
  id: number,
  payload: { resumeFileBase64: string; resumeFileName: string },
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.applicants}/${id}/resume`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update resume",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Work schedule row for ScheduleDisplay (weekday only). Times are in org timezone (America/Chicago). */
export type WorkScheduleDisplayItem = {
  id: string;
  dayOfWeek: number;
  firstName: string;
  lastName: string;
  companyName: string;
  startDisplay: string;
  endDisplay: string;
  start2Display: string | null;
  end2Display: string | null;
};

export type WorkSchedulesResponse = {
  daysOfWeek: string[];
  workSchedules: WorkScheduleDisplayItem[];
};

/** Call this to get weekday work schedules for Intern Schedules page (IT, admin, staff). */
export async function GET_WORK_SCHEDULES_API(): Promise<
  | { ok: true; data: WorkSchedulesResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.internsWorkSchedules, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load work schedules",
      status: res.status,
    };
  }
  return { ok: true, data: data as WorkSchedulesResponse };
}

/** URL for "Semester Schedules" export (GET returns file). */
export function getInternSchedulesExportUrl(): string {
  return API.archiveExportInternSchedules;
}

/** URL for "Export Timesheet" on Intern Details (GET returns file). */
export function getInternTimesheetExportUrl(internId: string): string {
  const id = internId.trim();
  if (!id) return API.archiveExportInternTimesheet;
  const qs = new URLSearchParams({ id }).toString();
  return `${API.archiveExportInternTimesheet}?${qs}`;
}

/** Current intern row for the Interns table (sortby applied on server). */
export type InternListItem = {
  id: string;
  cwid: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  companyName: string;
  semester: string;
  level: string | null;
  gradDate: string;
  wage: number;
  dob: string;
  hoursThisWeek: number;
  hoursBar: number;
  nameStyle: "text-bold" | "text-normal";
  companyStyle: "text-bold" | "text-normal";
};

/** Response from GET /api/interns (list with weekStart and isSummer for bar/flag). */
export type InternsListResponse = {
  interns: InternListItem[];
  weekStart: string;
  isSummer: boolean;
};

/** sortby: "lastname" | "company" | "hours" | "graddate" (or default lastname). */
export async function GET_INTERNS_API(sortby?: string): Promise<
  | { ok: true; data: InternsListResponse }
  | { ok: false; error: string; status?: number }
> {
  const url = sortby
    ? `${API.interns}?${new URLSearchParams({ sortby }).toString()}`
    : API.interns;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load interns",
      status: res.status,
    };
  }
  return { ok: true, data: data as InternsListResponse };
}

/** Response from GET /api/interns/without-reports (Interns Without Reports page). */
export type WithoutReportsItem = {
  firstName: string;
  lastName: string;
  companyName: string;
};
export type WithoutReportsResponse = {
  reportTypes: string[];
  impactCalcList: WithoutReportsItem[];
  presentationList: WithoutReportsItem[];
  impactTotalsList: WithoutReportsItem[];
};

export async function GET_INTERNS_WITHOUT_REPORTS_API(): Promise<
  | { ok: true; data: WithoutReportsResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.internsWithoutReports, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load data",
      status: res.status,
    };
  }
  return { ok: true, data: data as WithoutReportsResponse };
}

/** Timelog row for Intern Details week view. */
export type TimelogEntry = {
  id: string;
  start: string;
  end: string;
  description: string | null;
  lunch: number;
  hours: number;
};

/** Current intern detail (for Details page). */
export type InternDetailItem = {
  id: string;
  cwid: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  companyName: string;
  /** Company id for Employment dropdown (user's CompanyId). */
  companyId: number | null;
  semester: string;
  level: string | null;
  gradDate: string;
  /** ISO date for School Graduation (MMM yyyy). */
  gradDateIso: string | null;
  wage: number;
  dob: string;
  major: string | null;
  minor: string | null;
  school: string | null;
  department: string | null;
  mentorName: string | null;
  mentorTitle: string | null;
  mentorPhone: string | null;
  mentorEmail: string | null;
  note: string | null;
  /** Personal section */
  street: string | null;
  apt: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  hometown: string | null;
  contactName: string | null;
  contactRelationship: string | null;
  contactPhone: string | null;
  /** Blob name in resumes container (length > 15 = valid link). */
  resumeId: string | null;
  /** Blob name in intern-headshots container (opaque UUID). */
  headshotId: string | null;
  /** Blob name in checklist-impactcalculator container (length > 15 = valid link). */
  impactCalcId: string | null;
  /** Blob name in checklist-presentation container (length > 15 = valid link). */
  presentationId: string | null;
};

/** Work schedule entry for a single day (Mon–Fri) on Intern Details. */
export type WorkScheduleEntry = {
  day: string;
  startDisplay: string;
  endDisplay: string;
  start2Display: string | null;
  end2Display: string | null;
};

/** Response from GET /api/interns/[id] (optional ?date=yyyy-MM-dd for week). */
export type InternDetailsResponse = {
  intern: InternDetailItem;
  weekStart: string;
  weekEnd: string;
  totalHours: number;
  totalPeriodHours: number;
  totalAllTimeHours: number;
  thisWeek: TimelogEntry[];
  workSchedule: WorkScheduleEntry[];
};

/** Get one intern's details and week timelogs. date = yyyy-MM-dd (Sunday of week); omit for current week. */
export async function GET_INTERN_DETAIL_API(
  id: string,
  date?: string
): Promise<
  | { ok: true; data: InternDetailsResponse }
  | { ok: false; error: string; status?: number }
> {
  const url = date
    ? `${API.interns}/${encodeURIComponent(id)}?${new URLSearchParams({ date }).toString()}`
    : `${API.interns}/${encodeURIComponent(id)}`;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load intern details",
      status: res.status,
    };
  }
  return { ok: true, data: data as InternDetailsResponse };
}

/** Update intern CWID (IT only). PATCH /api/interns/[id]/cwid with body { cwid: string }. */
export async function PATCH_INTERN_CWID_API(
  id: string,
  cwid: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/cwid`, {
    ...defaultFetchOptions,
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cwid }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update CWID",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern's company (user's CompanyId). PATCH /api/interns/[id]/company with body { companyId: number }. */
export async function PATCH_INTERN_COMPANY_API(
  id: string,
  companyId: number
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/company`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ companyId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update company",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern department. PATCH /api/interns/[id]/department with body { department: string }. */
export async function PATCH_INTERN_DEPARTMENT_API(
  id: string,
  department: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/department`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ department }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update department",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern graduation date. PATCH /api/interns/[id]/grad-date with body { gradMonth, gradYear }. */
export async function PATCH_INTERN_GRAD_DATE_API(
  id: string,
  gradMonth: number,
  gradYear: number
): Promise<
  | { ok: true; gradDate: string; gradDateIso: string }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/grad-date`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ gradMonth, gradYear }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update graduation date",
      status: res.status,
    };
  }
  return {
    ok: true,
    gradDate: (data?.gradDate as string) ?? "",
    gradDateIso: (data?.gradDateIso as string) ?? "",
  };
}

/** Update intern mentor. PATCH /api/interns/[id]/mentor with body { mentorName?, mentorTitle?, mentorPhone?, mentorEmail? }. */
export async function PATCH_INTERN_MENTOR_API(
  id: string,
  payload: { mentorName?: string; mentorTitle?: string; mentorPhone?: string; mentorEmail?: string }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/mentor`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update mentor",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern hometown. PATCH /api/interns/[id]/hometown. Allowed for staff or intern (own record). */
export async function PATCH_INTERN_HOMETOWN_API(
  id: string,
  hometown: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/hometown`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ hometown }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update hometown",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern's own profile (Manage/EditInfo). PATCH /api/interns/[id]/edit-info. Intern only, own record. */
export async function PATCH_INTERN_EDIT_INFO_API(
  id: string,
  body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    dobMonth?: number;
    dobDay?: number;
    dobYear?: number;
    street?: string;
    apt?: string;
    city?: string;
    state?: string;
    zip?: string;
    contactName?: string;
    contactRelationship?: string;
    contactPhone?: string;
    hometown?: string;
    school?: string;
    major?: string;
    minor?: string;
    level?: string;
    gradMonth?: number;
    gradYear?: number;
  }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/edit-info`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update information",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern wage. PATCH /api/interns/[id]/wage with body { wage: number }. */
export async function PATCH_INTERN_WAGE_API(
  id: string,
  wage: number
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/wage`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ wage }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update wage",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update intern note. PATCH /api/interns/[id]/note with body { note: string }. */
export async function PATCH_INTERN_NOTE_API(
  id: string,
  note: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/note`, {
    ...defaultFetchOptions,
    method: "PATCH",
    body: JSON.stringify({ note }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update note",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Upload resume file for intern (admin, IT, staff). POST JSON with base64 file data. */
export async function UPDATE_INTERN_RESUME_API(
  id: string,
  payload: { resumeFileBase64: string; resumeFileName: string },
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/resume`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update resume",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Upload headshot for intern (admin, IT, staff). POST JSON with base64 file data. */
export async function UPDATE_INTERN_HEADSHOT_API(
  id: string,
  payload: { headshotFileBase64: string; headshotFileName: string },
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true; headshotId: string }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/headshot`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update picture",
      status: res.status,
    };
  }
  return {
    ok: true,
    headshotId: typeof data?.headshotId === "string" ? data.headshotId : "",
  };
}

/** Upload impact calc file for intern (admin, IT, staff). POST JSON with base64 file data. */
export async function UPDATE_INTERN_IMPACT_CALC_API(
  id: string,
  payload: { fileBase64: string; fileName: string },
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/impact-calc`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update impact calculator",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Upload presentation file for intern (admin, IT, staff). POST JSON with base64 file data. */
export async function UPDATE_INTERN_PRESENTATION_API(
  id: string,
  payload: { fileBase64: string; fileName: string },
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/presentation`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update presentation",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Payload for New Semester (Returning Intern). */
export type NewSemesterPayload = {
  semesterSeason: "April" | "July" | "November";
  semesterYear: number;
  wage: number;
  companyId: number;
};

/** Archive current stint as PastIntern and update intern for new semester (admin, IT). */
export async function POST_INTERN_NEW_SEMESTER_API(
  id: string,
  payload: NewSemesterPayload
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/new-semester`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to process new semester",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Download intern timesheet (Excel-style) before archiving. Call this before POST_INTERN_ARCHIVE_API / POST_INTERN_TO_APPLICANT_API so data still exists. */
export async function DOWNLOAD_INTERN_TIMESHEET_API(
  internId: string
): Promise<{ ok: true; filename?: string } | { ok: false; error: string }> {
  const url = `${API.archiveExportInternTimesheet}?${new URLSearchParams({ id: internId }).toString()}`;
  const res = await fetch(url, { credentials: "include", method: "GET" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: (data?.error as string) ?? "Failed to export timesheet" };
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition");
  const match = disposition?.match(/filename="?([^";\n]+)"?/);
  const filename = match?.[1]?.trim() ?? `Timelog-${internId}-${new Date().toISOString().slice(0, 10)}.xls`;
  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
  return { ok: true, filename };
}

/** Archive intern: snapshot to PastIntern, delete timelogs/schedules/intern/user. IT only. */
export async function POST_INTERN_ARCHIVE_API(
  id: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/archive`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify({}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to archive intern",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Send intern to applicant pool: PastIntern + Applicant (PrevIntern=true), delete timelogs/schedules/intern/user. IT only. */
export async function POST_INTERN_TO_APPLICANT_API(
  id: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(id)}/to-applicant`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify({}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to send intern to applicant pool",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Payload for creating a timelog. */
export type CreateTimelogPayload = {
  date: string;
  startTime: string;
  endTime: string;
  lunch: number;
  description: string;
};

/** Payload for editing a timelog. */
export type EditTimelogPayload = CreateTimelogPayload & {
  timelogId: string;
};

/** Create a new timelog for an intern. */
export async function CREATE_TIMELOG_API(
  internId: string,
  payload: CreateTimelogPayload
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(internId)}/timelog`, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to create timelog",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Update an existing timelog for an intern. */
export async function UPDATE_TIMELOG_API(
  internId: string,
  payload: EditTimelogPayload
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.interns}/${encodeURIComponent(internId)}/timelog`, {
    ...defaultFetchOptions,
    method: "PUT",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update timelog",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Delete the timelog for an intern on the given date (yyyy-MM-dd). */
export async function DELETE_TIMELOG_API(
  internId: string,
  date: string
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(
    `${API.interns}/${encodeURIComponent(internId)}/timelog?${new URLSearchParams({ date }).toString()}`,
    { ...defaultFetchOptions, method: "DELETE" }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete timelog",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Time week entry (intern's own /Time page). */
export type TimeWeekTimelogEntry = {
  id: string;
  start: string;
  end: string;
  description: string | null;
  lunch: number;
  hours: number;
};

export type TimeWeekResponse = {
  weekStart: string;
  weekEnd: string;
  thisWeek: TimeWeekTimelogEntry[];
  currentWeek: boolean;
  nextWeek: boolean;
  intern: {
    id: string;
    hometown: string | null;
    mentorName: string | null;
    mentorTitle: string | null;
    mentorPhone: string | null;
    mentorEmail: string | null;
  };
};

/** Get current intern's week data for /Time page. date = yyyy-MM-dd (Sunday); omit for current week. */
export async function GET_TIME_WEEK_API(
  date?: string
): Promise<
  | { ok: true; data: TimeWeekResponse }
  | { ok: false; error: string; status?: number }
> {
  const url = date
    ? `${API.time}?${new URLSearchParams({ date }).toString()}`
    : API.time;
  const res = await fetch(url, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load time week",
      status: res.status,
    };
  }
  return { ok: true, data: data as TimeWeekResponse };
}

/** Payload row for POST_TIME_UPDATE_API (one day). */
export type TimeWeekRow = {
  Id?: string;
  Date: string;
  StartHour?: string | null;
  StartMinute?: string | null;
  EndHour?: string | null;
  EndMinute?: string | null;
  Description?: string | null;
  Lunch?: string | number | null;
};

/** Save current intern's week (create/update/delete timelogs). Returns hours for saved week. */
export async function POST_TIME_UPDATE_API(
  week: TimeWeekRow[]
): Promise<
  | { ok: true; hours: number }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.timeUpdate, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify({ week }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to save timesheet",
      status: res.status,
    };
  }
  return { ok: true, hours: (data?.hours as number) ?? 0 };
}

/** Work schedule day for Interns/WorkSchedule page (first week of semester, Mon–Fri). */
export type WorkScheduleDayItem = {
  id: string;
  day: string;
  dayName: string;
  startHour1: string;
  startMinute1: string;
  endHour1: string;
  endMinute1: string;
  startHour2: string;
  startMinute2: string;
  endHour2: string;
  endMinute2: string;
  hasSecondBlock: boolean;
};

export type WorkSchedulePageResponse = {
  internId: string;
  weekStart: string;
  days: WorkScheduleDayItem[];
};

/** Get current intern's semester work schedule (first week Mon–Fri). */
export async function GET_WORK_SCHEDULE_PAGE_API(): Promise<
  | { ok: true; data: WorkSchedulePageResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.internsWorkSchedule, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load work schedule",
      status: res.status,
    };
  }
  return { ok: true, data: data as WorkSchedulePageResponse };
}

/** Payload row for POST_WORK_SCHEDULE_UPDATE_API (one day). */
export type WorkScheduleUpdateRow = {
  Id?: string;
  Day: string;
  StartHour1?: string | null;
  StartMinute1?: string | null;
  EndHour1?: string | null;
  EndMinute1?: string | null;
  StartHour2?: string | null;
  StartMinute2?: string | null;
  EndHour2?: string | null;
  EndMinute2?: string | null;
};

/** Save current intern's semester work schedule. */
export async function POST_WORK_SCHEDULE_UPDATE_API(
  week: WorkScheduleUpdateRow[]
): Promise<
  | { ok: true; valid: boolean }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.internsWorkScheduleUpdate, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify({ week }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to save work schedule",
      status: res.status,
    };
  }
  return { ok: true, valid: (data?.valid as boolean) ?? false };
}

export type TodoListResponse = {
  internId: string;
  firstName: string;
  lastName: string;
  semesterMonth: number | null;
  impactCalcId: string | null;
  presentationId: string | null;
  hasImpactTotals: boolean;
};

export async function GET_TODO_LIST_API(): Promise<
  | { ok: true; data: TodoListResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.internsTodoList, {
    ...defaultFetchOptions,
    method: "GET",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load to-do list",
      status: res.status,
    };
  }
  return { ok: true, data: data as TodoListResponse };
}

/** Past intern list item (for accordion table rows). */
export type PastInternItem = {
  id: number;
  firstName: string;
  lastName: string;
  company: string;
  school: string;
  semester: string;
  semesterLabel: string;
  midSemReportId: string | null;
  impactCalcId: string | null;
  presentationId: string | null;
};

/** Past intern index response: semesters (labels, newest first) and grouped lists. */
export type PastInternsIndexResponse = {
  semesters: string[];
  pastInternsGroupedBySemester: PastInternItem[][];
};

/** Call this to get past interns grouped by semester (IT, admin, staff, reception). */
export async function GET_PAST_INTERNS_API(): Promise<
  | { ok: true; data: PastInternsIndexResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.pastInterns, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load past interns",
      status: res.status,
    };
  }
  return { ok: true, data: data as PastInternsIndexResponse };
}

/** Past intern detail (for Details page). */
export type PastInternDetailItem = {
  id: number;
  cwid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  apt: string;
  gradDate: string;
  major: string;
  minor: string;
  level: string;
  semester: string;
  semesterLabel: string;
  company: string;
  school: string;
  wage: number;
  hrsWorked: number;
  mentorName: string;
  mentorPhone: string;
  mentorEmail: string;
  mentorTitle: string;
  note: string;
  hometown: string;
  hearAboutUs: string;
  midSemReportId: string | null;
  impactCalcId: string | null;
  presentationId: string | null;
};

/** Call this to get one past intern by id (for Details page). */
export async function GET_PAST_INTERN_BY_ID_API(id: number): Promise<
  | { ok: true; pastIntern: PastInternDetailItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.pastInterns}/${id}`, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Past intern not found",
      status: res.status,
    };
  }
  return { ok: true, pastIntern: data as PastInternDetailItem };
}

/** Call this to delete a past intern (IT only). */
export async function DELETE_PAST_INTERN_API(id: number): Promise<
  { ok: true } | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.pastInterns}/${id}`, {
    ...defaultFetchOptions,
    method: "DELETE",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete past intern",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Impact calculator download for a current intern. Served through the app so
 *  the file arrives named after the intern and semester rather than its stored blob GUID. */
export function getInternImpactCalcDownloadUrl(internId: string): string {
  return `${API.interns}/${encodeURIComponent(internId)}/impact-calc/download`;
}

/** Impact calculator download for a past intern. */
export function getPastInternImpactCalcDownloadUrl(pastInternId: number | string): string {
  return `${API.pastInterns}/${encodeURIComponent(String(pastInternId))}/impact-calc/download`;
}

/** Presentation/poster download for a current intern. */
export function getInternPresentationDownloadUrl(internId: string): string {
  return `${API.interns}/${encodeURIComponent(internId)}/presentation/download`;
}

/** Presentation/poster download for a past intern. */
export function getPastInternPresentationDownloadUrl(pastInternId: number | string): string {
  return `${API.pastInterns}/${encodeURIComponent(String(pastInternId))}/presentation/download`;
}

/** Build Intern Profile Report URL for a semester (date as yyyy-MM-dd). */
export function getPastInternExportUrl(semesterDateIso: string): string {
  const yyyyMmDd = semesterDateIso.slice(0, 10);
  return `${API.archiveExportPastIntern}?thisSemester=${encodeURIComponent(yyyyMmDd)}`;
}

/** Build Export ATN Report URL for past interns for one semester (date as yyyy-MM-dd). */
export function getPastInternAtnExportUrl(semesterDateIso: string): string {
  const yyyyMmDd = semesterDateIso.slice(0, 10);
  return `${API.archiveExportPastInternAtn}?thisSemester=${encodeURIComponent(yyyyMmDd)}`;
}

/** Single service for Details/Edit (full company name and all fields). */
export type ServiceDetailItem = {
  id: number;
  companyId: number | null;
  typeOfService: string;
  companyName: string;
  staffMember: string;
  fieldStaff: number;
  county: string;
  numberEmployeesTrained: number;
  certificate: boolean;
  numberInterns: number;
  startDate: string;
  endDate: string;
  completed: boolean;
};

/** Payload for updating a service (PUT /api/services/[id]). */
export type UpdateServicePayload = {
  typeOfService: string;
  staffMember: string;
  fieldStaff: number;
  county: string;
  numberEmployeesTrained: number;
  numberInterns: number;
  companyId: number;
  completed: boolean;
  certificate: boolean;
  startDateMonth: number;
  semesterYear: number;
  endDateMonth: number;
  semesterYearEnd: number;
};

/** Payload for creating a service (POST /api/services). Completed and Certificate are set to false. */
export type CreateServicePayload = {
  typeOfService: string;
  staffMember: string;
  fieldStaff: number;
  county: string;
  numberEmployeesTrained: number;
  numberInterns: number;
  companyId: number;
  startDateMonth: number;
  semesterYear: number;
  endDateMonth: number;
  semesterYearEnd: number;
};

/** Call this to get one service by id (for Details page). Returns 404 if not found. */
export async function GET_SERVICE_BY_ID_API(id: number): Promise<
  | { ok: true; service: ServiceDetailItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.services}/${id}`, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Service not found",
      status: res.status,
    };
  }
  return { ok: true, service: data as ServiceDetailItem };
}

/** Call this to update a service (PUT). Redirect to Details on success. */
export async function UPDATE_SERVICE_API(
  id: number,
  payload: UpdateServicePayload
): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(`${API.services}/${id}`, {
    ...defaultFetchOptions,
    method: "PUT",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update service",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Call this to create a service (POST). Redirect to /Services on success. */
export async function CREATE_SERVICE_API(
  payload: CreateServicePayload
): Promise<{ ok: true; id: number } | { ok: false; error: string; status?: number }> {
  const res = await fetch(API.services, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to create service",
      status: res.status,
    };
  }
  const id = typeof data?.id === "number" ? data.id : 0;
  return { ok: true, id };
}

/** Call this to delete a service. Returns 404 if not found. Redirect to /Services on success. */
export async function DELETE_SERVICE_API(
  id: number
): Promise<{ ok: true } | { ok: false; error: string; status?: number }> {
  const res = await fetch(`${API.services}/${id}`, {
    ...defaultFetchOptions,
    method: "DELETE",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete service",
      status: res.status,
    };
  }
  return { ok: true };
}

/** Payload for creating a presentation (JSON body with base64 file to avoid multipart handling issues). */
export type CreatePresentationPayload = {
  presentationFileBase64: string;
  presentationFileName: string;
  presentationName: string;
  companyId: string | number;
  presentationSeason: string;
  presentationYear: string;
};

/** Call this to create a presentation (IT only). Sends JSON with base64-encoded file. */
export async function CREATE_PRESENTATION_API(
  payload: CreatePresentationPayload,
  options?: { signal?: AbortSignal }
): Promise<
  | { ok: true; id: string }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.presentations, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to upload presentation",
      status: res.status,
    };
  }
  const id = (data as { id?: string }).id;
  if (typeof id !== "string") {
    return {
      ok: false,
      error: (data?.error as string) ?? "Invalid response from server",
      status: res.status,
    };
  }
  return { ok: true, id };
}

/** Company list item (Name and Abbreviation from DB). */
export type CompanyItem = { id: number; name: string; abbreviation: string };

/** Call this to get the companies list, ordered by name. */
export async function GET_COMPANIES_API(): Promise<
  | { ok: true; companies: CompanyItem[] }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.companies, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load companies",
      status: res.status,
    };
  }
  return { ok: true, companies: data as CompanyItem[] };
}

/** Call this to get one company for the Edit form. */
export async function GET_COMPANY_API(id: number): Promise<
  | { ok: true; company: CompanyItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.companies}/${id}`, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load company",
      status: res.status,
    };
  }
  return { ok: true, company: data as CompanyItem };
}

/** Call this to create a company. */
export async function CREATE_COMPANY_API(body: {
  name: string;
  abbreviation: string;
}): Promise<
  | { ok: true; company: CompanyItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.companies, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to create company",
      status: res.status,
    };
  }
  return { ok: true, company: data as CompanyItem };
}

/** Call this to update a company. */
export async function UPDATE_COMPANY_API(
  id: number,
  body: { name: string; abbreviation: string }
): Promise<
  | { ok: true; company: CompanyItem }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.companies}/${id}`, {
    ...defaultFetchOptions,
    method: "PUT",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update company",
      status: res.status,
    };
  }
  return { ok: true, company: data as CompanyItem };
}

/** Call this to delete a company. */
export async function DELETE_COMPANY_API(id: number): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.companies}/${id}`, {
    ...defaultFetchOptions,
    method: "DELETE",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete company",
      status: res.status,
    };
  }
  return { ok: true };
}

/** User row for the Manage Users table (by role). canDelete is false when user has an associated Intern. */
export type UserListItem = {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  canDelete: boolean;
};

const USERS_BY_ROLE_KEYS = [
  "accountant",
  "admin",
  "advisor",
  "client",
  "IT",
  "staff",
  "intern",
  "reception",
] as const;

export type UsersByRoleResponse = {
  byRole: Record<(typeof USERS_BY_ROLE_KEYS)[number], UserListItem[]>;
  usersWithoutRole: UserListItem[];
};

/** Call this to get all users grouped by role (admin/IT only). */
export async function GET_USERS_API(): Promise<
  | { ok: true; data: UsersByRoleResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.users, { ...defaultFetchOptions, method: "GET" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load users",
      status: res.status,
    };
  }
  return { ok: true, data: data as UsersByRoleResponse };
}

/** Payload for creating a user. Server returns a one-time temporary password. */
export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  companyId: number;
  role: string;
};

/** Call this to create a user (IT only). Returns credentials to show once. */
export async function CREATE_USER_API(
  payload: CreateUserPayload
): Promise<
  | { ok: true; id: string; userName: string; temporaryPassword: string }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(API.users, {
    ...defaultFetchOptions,
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to create user",
      status: res.status,
    };
  }
  const id = (data as { id?: string }).id;
  const userName = (data as { userName?: string }).userName;
  const temporaryPassword = (data as { temporaryPassword?: string }).temporaryPassword;
  if (
    typeof id !== "string" ||
    typeof userName !== "string" ||
    typeof temporaryPassword !== "string"
  ) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Invalid response from server",
      status: res.status,
    };
  }
  return { ok: true, id, userName, temporaryPassword };
}

/** Call this to reset a user's password (admin/IT only). Returns a one-time temporary password. */
export async function RESET_USER_PASSWORD_API(userId: string): Promise<
  | { ok: true; userName: string; temporaryPassword: string }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.users}/${encodeURIComponent(userId)}/reset-password`, {
    ...defaultFetchOptions,
    method: "POST",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to reset password",
      status: res.status,
    };
  }
  const userName = (data as { userName?: string }).userName;
  const temporaryPassword = (data as { temporaryPassword?: string }).temporaryPassword;
  if (typeof userName !== "string" || typeof temporaryPassword !== "string") {
    return {
      ok: false,
      error: "Invalid response from server",
      status: res.status,
    };
  }
  return { ok: true, userName, temporaryPassword };
}

/** Call this to delete a user (IT only). Removes intern/timelogs if present, then roles, logins, user. */
export async function DELETE_USER_API(userId: string): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.users}/${encodeURIComponent(userId)}`, {
    ...defaultFetchOptions,
    method: "DELETE",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to delete user",
      status: res.status,
    };
  }
  return { ok: true };
}

/** User roles for Assign Roles page (all 8 roles; intern is display-only). */
export type UserRolesResponse = {
  firstName: string;
  lastName: string;
  roles: Record<string, boolean>;
};

/** Call this to get a user's name and current roles (IT only). */
export async function GET_USER_ROLES_API(userId: string): Promise<
  | { ok: true; data: UserRolesResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.users}/${encodeURIComponent(userId)}/roles`, {
    ...defaultFetchOptions,
    method: "GET",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load user roles",
      status: res.status,
    };
  }
  return { ok: true, data: data as UserRolesResponse };
}

/** Payload for updating roles (editable roles only; intern is not sent). */
export type UpdateUserRolesPayload = {
  accountant?: boolean;
  admin?: boolean;
  advisor?: boolean;
  client?: boolean;
  IT?: boolean;
  reception?: boolean;
  staff?: boolean;
};

/** Call this to update a user's roles (IT only). Intern is not updated. */
export async function UPDATE_USER_ROLES_API(
  userId: string,
  payload: UpdateUserRolesPayload
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(`${API.users}/${encodeURIComponent(userId)}/roles`, {
    ...defaultFetchOptions,
    method: "PUT",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to update roles",
      status: res.status,
    };
  }
  return { ok: true };
}

export type ImpactTotalsResponse = {
  increasedSales: number | string;
  retainedSales: number | string;
  jobsCreated: number | string;
  numberJobsCreated: number | string;
  jobsRetained: number | string;
  numberJobsRetained: number | string;
  costAvoidanceGovtFines: number | string;
  timeCostReduction: number | string;
  investments: number | string;
  avoidedInvestments: number | string;
};

export async function GET_IMPACT_TOTALS_API(
  internId: string
): Promise<
  | { ok: true; data: ImpactTotalsResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(
    `${API.interns}/${encodeURIComponent(internId)}/impact-totals`,
    {
      ...defaultFetchOptions,
      method: "GET",
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to load impact totals",
      status: res.status,
    };
  }

  return { ok: true, data: data as ImpactTotalsResponse };
}

export async function SAVE_IMPACT_TOTALS_API(
  internId: string,
  body: ImpactTotalsResponse
): Promise<
  | { ok: true }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(
    `${API.interns}/${encodeURIComponent(internId)}/impact-totals`,
    {
      ...defaultFetchOptions,
      method: "POST",
      body: JSON.stringify(body),
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to save impact totals",
      status: res.status,
    };
  }

  return { ok: true };
}

export type ImpactCalcTotalsResponse = {
  hasFile: boolean;
  values: Record<keyof ImpactTotalsResponse, number | null> | null;
  hasAnyValue: boolean;
  reason?: string;
};

/** Reads the totals out of the intern's uploaded impact calculator so the
 *  form can be pre-filled. Callers should treat any failure as "no
 *  suggestion available" rather than surfacing an error. */
export async function GET_IMPACT_CALC_TOTALS_API(
  internId: string
): Promise<
  | { ok: true; data: ImpactCalcTotalsResponse }
  | { ok: false; error: string; status?: number }
> {
  const res = await fetch(
    `${API.interns}/${encodeURIComponent(internId)}/impact-calc`,
    {
      ...defaultFetchOptions,
      method: "GET",
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      ok: false,
      error: (data?.error as string) ?? "Failed to read impact calculator",
      status: res.status,
    };
  }

  return { ok: true, data: data as ImpactCalcTotalsResponse };
}