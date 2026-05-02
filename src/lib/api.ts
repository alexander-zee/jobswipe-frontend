"use client";

export type JobStatus = "pending" | "skipped" | "saved" | "applied";

export type Job = {
  id: number;
  title: string;
  company: string;
  logo_url: string | null;
  description: string | null;
  score: number;
  status: JobStatus;
  source_name?: string | null;
  source_url?: string | null;
  category?: string | null;
  job_location?: string | null;
  tags?: string | null;
  salary?: string | null;
  job_type?: string | null;
  user_notes?: string | null;
  interest_level?: number;
  archived?: boolean;
};

export type Profile = {
  preferred_keywords: string;
  avoid_keywords: string;
  preferred_categories: string;
  preferred_locations: string;
  remote_only: boolean;
  auto_apply_enabled: boolean;
  auto_apply_min_score: number;
};

export type Stats = {
  pending: number;
  saved: number;
  applied: number;
  skipped: number;
  archived: number;
  total: number;
};

export type ImportSourceResult = {
  source: string;
  fetched: number;
  imported: number;
  duplicates: number;
  failed: number;
  message: string;
};

export type ImportResponse = {
  imported_count: number;
  duplicate_count: number;
  failed_count: number;
  dry_run: boolean;
  source_results: ImportSourceResult[];
};

export type ImportRun = {
  id: number;
  sources: string;
  query: string;
  limit_per_source: number;
  imported_count: number;
  duplicate_count: number;
  failed_count: number;
  dry_run: boolean;
  summary_json?: string | null;
};

export const API_BASE_URL = "http://localhost:8000";
const TOKEN_KEY = "jobswipe_token";

export function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    const body = await response.text();
    let message = body || `Request failed: ${response.status}`;
    try {
      const parsed = JSON.parse(body) as { detail?: string };
      if (parsed?.detail) {
        message = parsed.detail;
      }
    } catch {
      // Keep raw body if it's not JSON.
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export const api = {
  register: (email: string, password: string) =>
    request<{ access_token: string; token_type: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ id: number; email: string }>("/auth/me"),
  getStats: () => request<Stats>("/jobs/stats"),
  getNextJob: () => request<Job | null>("/jobs/next"),
  getJobs: (status?: JobStatus, limit = 100) =>
    request<Job[]>(`/jobs?${status ? `status=${status}&` : ""}limit=${limit}`),
  searchJobs: (q: string, status?: JobStatus, limit = 100, source?: string) =>
    request<Job[]>(
      `/jobs/search?q=${encodeURIComponent(q)}${status ? `&status=${status}` : ""}${
        source ? `&source=${encodeURIComponent(source)}` : ""
      }&limit=${limit}`,
    ),
  getRecommendations: (limit = 10) =>
    request<Job[]>(`/jobs/recommendations?limit=${limit}`),
  updateJobStatus: (jobId: number, status: Exclude<JobStatus, "pending">) =>
    request<Job>(`/jobs/${jobId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  updateJobDetails: (
    jobId: number,
    payload: {
      user_notes?: string;
      interest_level?: number;
      archived?: boolean;
      score?: number;
    },
  ) =>
    request<Job>(`/jobs/${jobId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  createJob: (payload: {
    title: string;
    company?: string;
    description?: string;
    score?: number;
  }) =>
    request<Job>("/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  importJobs: (payload: {
    query: string;
    sources: string[];
    limit_per_source: number;
    dry_run?: boolean;
  }) =>
    request<ImportResponse>("/jobs/import", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getImportRuns: (limit = 20) =>
    request<ImportRun[]>(`/jobs/import-runs?limit=${limit}`),
  getProfile: () => request<Profile>("/profile"),
  saveProfile: (payload: Profile) =>
    request<Profile>("/profile", { method: "PUT", body: JSON.stringify(payload) }),
  previewAutoApply: (maxJobs = 25) =>
    request<{
      selected_count: number;
      affected_count: number;
      dry_run: boolean;
      selected_job_ids: number[];
    }>(`/auto-apply/preview?max_jobs=${maxJobs}`, { method: "POST" }),
  runAutoApply: (maxJobs = 25) =>
    request<{
      selected_count: number;
      affected_count: number;
      dry_run: boolean;
      selected_job_ids: number[];
    }>(`/auto-apply/run?max_jobs=${maxJobs}`, { method: "POST" }),
};
