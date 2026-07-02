import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import DashboardCard from "../components/DashboardCard";
import PageActions from "../components/PageActions";
import StatCard from "../components/StatCard";
import { storage } from "../services/storage";
import { dashboardCards } from "../utils/navigation";
import { calculateJobReadiness } from "../utils/predictor";

export default function DashboardPage() {
  const academics = storage.getFiles("academics");
  const resume = storage.getFiles("resume");
  const certificate = storage.getFiles("certificate");
  const github = storage.getGithub();
  const linkedin = storage.getLinkedIn();
  const platform = storage.getPlatform();

  const readiness = calculateJobReadiness({
    academics,
    resume,
    certificate,
    github,
    linkedin,
    platform,
  });

  return (
    <AppShell
      title="Dashboard"
      description="Track your portfolio strength, upload documents, and move toward job readiness."
      actions={<PageActions />}
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Academic Files" value={academics.length} hint="Keep marksheets and transcripts organized." />
        <StatCard label="Certificates" value={certificate.length} hint="Add proof of skills and participation." />
        <StatCard label="Connected Profiles" value={[github, linkedin].filter(Boolean).length} hint="Build a recruiter-friendly online presence." />
        <StatCard label="Job Readiness" value={`${readiness.score}%`} hint={`${readiness.status} opportunity potential right now.`} />
      </section>

      <section className="glass mt-6 rounded-[28px] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <Sparkles size={14} />
              Smart Insight
            </p>
            <h3 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              Your portfolio is currently rated {String(readiness.status).toLowerCase()} at {readiness.score}%.
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Add stronger documents and profile links to improve your selection chance prediction and create a more complete professional narrative.
            </p>
          </div>
          <Link
            to="/academics"
            state={{ activeTab: "readiness" }}
            className="rounded-2xl border border-slate-200/70 bg-white/70 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-white dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
          >
            View detailed prediction
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dashboardCards.map((card) => (
          <DashboardCard key={card.path} {...card} />
        ))}
      </section>
    </AppShell>
  );
}
