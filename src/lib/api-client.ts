"use client";

import type { PaginationMeta } from "@/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";

export interface ApiFieldError {
  path: string;
  message: string;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors: ApiFieldError[];

  constructor(message: string, status = 500, code?: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export interface Envelope<T> {
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  retry?: boolean;
}

async function requestEnvelope<T>(
  path: string,
  options: RequestOptions = {},
): Promise<Envelope<T>> {
  const { body, retry = true, headers, ...rest } = options;
  const isFormData = body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(isFormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(headers ?? {}),
      },
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      "Cannot reach the API. Check that the server is running.",
      503,
      "NETWORK_ERROR",
    );
  }

  if (
    response.status === 401 &&
    retry &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/refresh")
  ) {
    const refreshed = await refreshSession();
    if (refreshed) return requestEnvelope<T>(path, { ...options, retry: false });
  }

  if (response.status === 204) return { data: undefined as T };

  let payload: {
    success?: boolean;
    data?: T;
    meta?: PaginationMeta;
    message?: string;
    code?: string;
    errors?: ApiFieldError[];
  } | null = null;

  try {
    payload = await response.json();
  } catch {
    // no body
  }

  if (!response.ok || !payload?.success) {
    throw new ApiClientError(
      payload?.message ?? "Something went wrong. Please try again.",
      response.status,
      payload?.code,
      payload?.errors ?? [],
    );
  }

  return {
    data: payload.data as T,
    meta: payload.meta,
    message: payload.message,
  };
}

export const apiClient = {
  get: async <T>(path: string) => (await requestEnvelope<T>(path)).data,
  getPage: <T>(path: string) => requestEnvelope<T[]>(path),
  post: async <T>(path: string, body?: unknown) =>
    (await requestEnvelope<T>(path, { method: "POST", body })).data,
  patch: async <T>(path: string, body?: unknown) =>
    (await requestEnvelope<T>(path, { method: "PATCH", body })).data,
  put: async <T>(path: string, body?: unknown) =>
    (await requestEnvelope<T>(path, { method: "PUT", body })).data,
  delete: async <T>(path: string) =>
    (await requestEnvelope<T>(path, { method: "DELETE" })).data,
  upload: async <T>(path: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return (await requestEnvelope<T>(path, { method: "POST", body: formData })).data;
  },
};
