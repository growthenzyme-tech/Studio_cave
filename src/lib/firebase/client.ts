
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import app from "@/lib/firebase/app";

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Fail fast if Storage is unavailable (e.g. Spark plan) so uploads fall back cleanly.
if (typeof window !== "undefined") {
  storage.maxUploadRetryTime = 4000;
}

export default app;
