import { getAnalytics, isSupported } from "firebase/analytics";
import app from "@/lib/firebase/app";

export const analyticsPromise = typeof window === "undefined"
  ? Promise.resolve(null)
  : isSupported().then((supported) => supported ? getAnalytics(app) : null);
