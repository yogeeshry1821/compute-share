"use client";

import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { getSessionDeadline } from "@/lib/session-lifetime";

export function SessionExpiry({
  createdAt,
  expiresAt,
}: {
  createdAt: Date | string;
  expiresAt: Date | string;
}) {
  useEffect(() => {
    const deadline = getSessionDeadline(createdAt, expiresAt);
    let signingOut = false;
    let timer: number;

    function checkDeadline() {
      window.clearTimeout(timer);
      if (Date.now() >= deadline) {
        if (signingOut) return;
        signingOut = true;
        void authClient.signOut().catch(() => {}).finally(() => {
          window.location.replace("/login");
        });
      } else {
        timer = window.setTimeout(checkDeadline, deadline - Date.now());
      }
    }

    checkDeadline();
    window.addEventListener("focus", checkDeadline);
    document.addEventListener("visibilitychange", checkDeadline);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", checkDeadline);
      document.removeEventListener("visibilitychange", checkDeadline);
    };
  }, [createdAt, expiresAt]);

  return null;
}
