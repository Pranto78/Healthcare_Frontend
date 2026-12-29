"use client";

import { useEffect, useState } from "react";

type Health = { status: "ok" | "degraded"; database: "up" | "down" };

export function HealthStatus() {
  const [message, setMessage] = useState("Checking the system…");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { signal: controller.signal })
      .then(async (res) => {
        // 503 still carries a health body: the API runs, its database does not.
        if (!res.ok && res.status !== 503) throw new Error(String(res.status));
        const health = (await res.json()) as Health;
        setMessage(`API: running · Database: ${health.database}`);
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage("API: not reachable");
      });
    return () => controller.abort();
  }, []);

  return <p role="status">{message}</p>;
}
