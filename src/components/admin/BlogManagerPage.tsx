"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import BlogManager from "@/components/admin/BlogManager";
import { auth, db } from "@/lib/firebase/client";

type BlogManagerPageProps = { view: "list" | "editor"; editSlug?: string };

export default function BlogManagerPage({ view, editSlug }: BlogManagerPageProps) {
  const router = useRouter();
  const [adminUid, setAdminUid] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (!active) return;
        if (!userDoc.exists() || userDoc.data().role !== "admin") {
          await signOut(auth);
          router.replace("/admin/login");
          return;
        }
        setAdminUid(user.uid);
        setLoading(false);
      } catch {
        if (!active) return;
        await signOut(auth);
        router.replace("/admin/login");
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  if (loading) return <div className="flex min-h-40 items-center justify-center" role="status" aria-label="Loading"><span className="h-6 w-6 animate-spin rounded-full border-2 border-[#e5e3dd] border-t-[#c96e64]" /></div>;
  return <BlogManager adminUid={adminUid} view={view} editSlug={editSlug} />;
}
