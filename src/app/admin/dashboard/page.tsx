
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      try {
        const adminRef = doc(db, "users", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (!adminSnap.exists() || adminSnap.data().role !== "admin") {
          await signOut(auth);
          router.replace("/admin/login");
          return;
        }

        setEmail(user.email ?? "");
        setLoading(false);
      } catch {
        await signOut(auth);
        router.replace("/admin/login");
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/admin/login");
  };

  if (loading) {
    return <main className="p-10">Loading dashboard...</main>;
  }

  return (
    <main className="min-h-screen bg-[#F5F5F0] p-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-[#29382F]">
              Studio Cave Dashboard
            </h1>
            <p className="mt-2 text-gray-500">
              Welcome, {email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-[#29382F] px-5 py-3 text-white"
          >
            Logout
          </button>
        </header>

        <section className="mt-10 grid gap-6 md:grid-cols-3">
          {["Total Blogs", "Published Blogs", "Draft Blogs"].map((item) => (
            <div key={item} className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-gray-500">{item}</p>
              <p className="mt-4 text-3xl font-semibold text-[#29382F]">
                0
              </p>
            </div>
          ))}
        </section>

        <div className="mt-8 rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-[#29382F]">
            Blog Management
          </h2>
          <p className="mt-2 text-gray-500">
            Your blog management tools will appear here.
          </p>
        </div>
      </div>
    </main>
  );
}
