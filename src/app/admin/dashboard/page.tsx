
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

  if (loading) return <div className="min-h-screen bg-[#F7F6F3] p-10 text-[#111315]">Loading dashboard…</div>;

  return (
    <div className="min-h-screen bg-[#F7F6F3] bg-[radial-gradient(circle_at_92%_6%,rgba(246,192,84,0.34),transparent_42%),radial-gradient(circle_at_8%_90%,rgba(195,224,238,0.48),transparent_46%),linear-gradient(180deg,#FAF8F4_0%,#F2F4F7_100%)] px-4 py-8 text-[#111315] sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#0E6B8A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E38D2C]" aria-hidden="true" />
              Studio Cave CMS
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111315]">Blog dashboard</h1>
            <p className="mt-1.5 text-sm text-[#6E737D]">Signed in as {email}</p>
          </div>

          <div className="flex items-center gap-3">
            <a href="/admin/blogs/new" className="rounded-full bg-[#111315] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-18px_rgba(17,19,21,0.85)] transition hover:bg-[#0B5E7D]">Create New Blog</a>
            <button
              onClick={handleLogout}
              className="rounded-full border border-white/80 bg-white/85 px-5 py-3 text-sm font-medium text-[#111315] shadow-sm transition hover:bg-white"
            >
              Logout
            </button>
          </div>
        </header>
        <section className="relative isolate mt-7 overflow-hidden rounded-3xl border border-white/35 bg-[radial-gradient(circle_at_12%_88%,rgba(184,102,20,0.92),transparent_46%),radial-gradient(circle_at_72%_18%,rgba(104,182,214,0.85),transparent_52%),linear-gradient(135deg,#2F7FA0_0%,#0B5E7D_55%,#084D68_100%)] px-6 py-7 text-white shadow-[0_24px_48px_-32px_rgba(11,94,125,0.65)] sm:px-9 sm:py-9" aria-labelledby="dashboard-welcome-title">
          <div className="relative z-10 max-w-2xl">
            <p className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FDF2DF] backdrop-blur-md">{timeGreeting}</p>
            <h2 id="dashboard-welcome-title" className="mt-3 text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">Hi, {adminName}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base sm:leading-7">{greetingDescription}</p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-9 hidden h-[230px] w-[390px] items-center justify-center opacity-95 sm:flex lg:right-5">
            <svg viewBox="0 0 390 230" fill="none" className="h-full w-full">
              <circle cx="255" cy="116" r="100" fill="#FFFFFF" fillOpacity=".1" />
              <circle cx="255" cy="116" r="78" stroke="#FFFFFF" strokeOpacity=".26" />
              <path d="M134 179h200l-13 11H147l-13-11Z" fill="#FFFFFF" />
              <path d="M165 79h117c5 0 9 4 9 9v75H156V88c0-5 4-9 9-9Z" fill="#FFFFFF" />
              <path d="M166 89h115v61H166V89Z" fill="#0B5E7D" />
              <path d="m166 126 29-25 27 22 19-16 40 32v11H166v-24Z" fill="#F6C054" fillOpacity=".95" />
              <path d="M156 163h140l12 16H143l13-16Z" fill="#111315" />
              <path d="M209 170h35l4 5h-43l4-5Z" fill="#F6C054" />
              <path d="m105 101 24-22 21 19" stroke="#F6C054" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M118 101v33h24v-33" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
              <path d="M125 134v-15h10v15" stroke="#F6C054" strokeWidth="3" strokeLinejoin="round" />
              <path d="m326 61 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#FFFFFF" />
              <circle cx="312" cy="116" r="4" fill="#F6C054" />
            </svg>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#F6C054]/20 sm:hidden" />
        </section>
        <BlogManager adminUid={adminUid} view="dashboard" />
      </div>
    </div>
  );
}
