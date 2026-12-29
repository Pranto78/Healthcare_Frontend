"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, api, messageOf } from "./api";

interface State<T> {
  path: string | null;
  data?: T;
  error: string;
}

/**
 * Loads a path and, with `every`, keeps it fresh. Refreshing stops while the
 * tab is hidden and starts again at once when it is shown.
 */
export function useLoad<T>(path: string | null, every?: number) {
  const [state, setState] = useState<State<T>>({ path: null, error: "" });
  const latest = useRef(0);

  const load = useCallback(
    async (background = false) => {
      if (!path) return;
      const request = ++latest.current;
      try {
        const data = await api<T>(path, { background });
        // A slower, older answer must not replace a newer one.
        if (request === latest.current) setState({ path, data, error: "" });
      } catch (caught) {
        if (request !== latest.current) return;
        if (caught instanceof ApiError && caught.status === 401) {
          window.location.replace("/login");
          return;
        }
        // Keep showing the last data; the message says it may be old.
        setState((old) => ({
          path,
          data: old.path === path ? old.data : undefined,
          error: messageOf(caught),
        }));
      }
    },
    [path],
  );

  useEffect(() => {
    const first = setTimeout(load, 0);
    const refresh = () => {
      if (every && !document.hidden) void load(true);
    };
    const timer = every ? setInterval(refresh, every) : undefined;
    document.addEventListener("visibilitychange", refresh);
    return () => {
      // A counter, not a DOM node: the newest value is the one we want.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      latest.current++;
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load, every]);

  /** Shows an answer we already have, and drops any refresh on its way. */
  const setData = useCallback(
    (data: T) => {
      latest.current++;
      setState({ path, data, error: "" });
    },
    [path],
  );

  const current = state.path === path;
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : "",
    reload: load,
    setData,
  };
}

/** Runs one action at a time and keeps its error message. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (caught) {
      setError(messageOf(caught));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, error, run, setError };
}
