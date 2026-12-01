"use client";

import { useEffect } from "react";

export default function FirebaseAnalytics() {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return;
    void import("@/lib/firebase/analytics").then(({ analyticsPromise }) => analyticsPromise).catch(() => null);
  }, []);

  return null;
}
