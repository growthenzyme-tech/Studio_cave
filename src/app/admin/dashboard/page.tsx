
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { useRouter } from "next/navigation";
import BlogManager from "@/components/admin/BlogManager";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [adminUid, setAdminUid] = useState("");
  const [adminName, setAdminName] = useState("Studio Cave Admin");
  const [timeGreeting, setTimeGreeting] = useState("Good day");
  const [greetingDescription, setGreetingDescription] = useState("Your journal is ready whenever you are.");

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) {
        setTimeGreeting("Good morning");
        setGreetingDescription("A fresh day for fresh ideas. Review recent posts or start drafting your next story.");
      } else if (hour >= 12 && hour < 17) {
        setTimeGreeting("Good afternoon");
        setGreetingDescription("Keep your journal moving. Check recent updates or prepare an article for publishing.");
      } else if (hour >= 17 && hour < 21) {
        setTimeGreeting("Good evening");
        setGreetingDescription("Take a moment to review your latest updates or save a draft for later.");
      } else {
        setTimeGreeting("Good night");
        setGreetingDescription("Working late? Your drafts and recent updates will be right here when you need them.");
      }
    };

    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(timer);
  }, []);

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
        setAdminUid(user.uid);
        setAdminName(user.displayName?.trim() || "Studio Cave Admin");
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

  if (loading) return <div className="min-h-screen bg-[#F7F7F5] p-10 text-[#111111]">Loading dashboard…</div>;

  return (
    <div className="min-h-screen bg-[#F7F7F5] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A16207]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
              Studio Cave CMS
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111111]">Blog dashboard</h1>
            <p className="mt-1.5 text-sm text-[#666660]">Signed in as {email}</p>
          </div>

          <div className="flex items-center gap-3">
            <a href="/admin/blogs/new" className="rounded-lg bg-[#FACC15] px-5 py-3 text-sm font-semibold text-[#111111] shadow-sm transition hover:bg-[#FDE047]">Create New Blog</a>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-[#D4D4CC] bg-white px-5 py-3 text-sm font-medium text-[#111111] transition hover:border-[#111111]"
            >
              Logout
            </button>
          </div>
        </header>
        <section className="relative isolate mt-7 overflow-hidden rounded-2xl border border-black bg-[#111111] px-6 py-7 text-white shadow-[0_24px_48px_-32px_rgba(0,0,0,0.65)] sm:px-9 sm:py-9" aria-labelledby="dashboard-welcome-title">
          <div className="relative z-10 max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FACC15]">{timeGreeting}</p>
            <h2 id="dashboard-welcome-title" className="mt-2 text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">Hi, {adminName}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base sm:leading-7">{greetingDescription}</p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-9 hidden h-[230px] w-[390px] items-center justify-center opacity-95 sm:flex lg:right-5">
            <svg viewBox="0 0 390 230" fill="none" className="h-full w-full">
              <circle cx="255" cy="116" r="100" fill="#1D1D1D" />
              <circle cx="255" cy="116" r="78" stroke="#FACC15" strokeOpacity=".28" />
              <path d="M134 179h200l-13 11H147l-13-11Z" fill="#FFFFFF" />
              <path d="M165 79h117c5 0 9 4 9 9v75H156V88c0-5 4-9 9-9Z" fill="#FFFFFF" />
              <path d="M166 89h115v61H166V89Z" fill="#181818" />
              <path d="m166 126 29-25 27 22 19-16 40 32v11H166v-24Z" fill="#FACC15" fillOpacity=".9" />
              <path d="M156 163h140l12 16H143l13-16Z" fill="#2A2A2A" />
              <path d="M209 170h35l4 5h-43l4-5Z" fill="#FACC15" />
              <path d="m105 101 24-22 21 19" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M118 101v33h24v-33" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
              <path d="M125 134v-15h10v15" stroke="#FACC15" strokeWidth="3" strokeLinejoin="round" />
              <path d="m326 61 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#FACC15" />
              <circle cx="312" cy="116" r="4" fill="#FACC15" />
            </svg>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#FACC15]/15 sm:hidden" />
        </section>
        <BlogManager adminUid={adminUid} view="dashboard" />
      </div>
    </div>
  );
}
