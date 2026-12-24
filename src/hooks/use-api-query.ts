"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Result<T> = { path: string; key: string; data: T | null; error: string | null };

/**
 * GET helper for client components. Keeps the previous data visible while a new request loads.
 * Pass `auth: false` for public data, so it also loads for visitors who are not logged in.
 */
export function useApiQuery<T>(path: string | null, { auth = true }: { auth?: boolean } = {}) {
  const [token, setToken] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = path ? `${path}#${token}` : "";

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    apiFetch<T>(path, { auth })
      .then((data) => {
        if (!cancelled) setResult({ path, key, data, error: null });
      })
      .catch((error: Error) => {
        if (cancelled) return;
        // Rows of another filter or page must not stand in for the ones that failed to load.
        setResult((previous) => ({ path, key, data: previous?.path === path ? previous.data : null, error: error.message }));
      });
    return () => {
      cancelled = true;
    };
  }, [path, key, auth]);

  const reload = useCallback(() => setToken((value) => value + 1), []);
  const loading = Boolean(path) && result?.key !== key;
  return { data: result?.data ?? null, error: result?.key === key ? result.error : null, loading, reload };
}