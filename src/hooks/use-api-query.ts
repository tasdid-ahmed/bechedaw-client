"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Result<T> = { key: string; data: T | null; error: string | null };

/** GET helper for client components. Keeps the previous data visible while a new request loads. */
export function useApiQuery<T>(path: string | null) {
  const [token, setToken] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = path ? `${path}#${token}` : "";

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    apiFetch<T>(path)
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: null });
      })
      .catch((error: Error) => {
        if (!cancelled) setResult((previous) => ({ key, data: previous?.data ?? null, error: error.message }));
      });
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setToken((value) => value + 1), []);
  const loading = Boolean(path) && result?.key !== key;
  return { data: result?.data ?? null, error: result?.key === key ? result.error : null, loading, reload };
}