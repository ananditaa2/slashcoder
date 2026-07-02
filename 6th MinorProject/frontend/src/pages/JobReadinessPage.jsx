import { motion } from "framer-motion";
import { BriefcaseBusiness, CheckCircle2, CircleDashed, TrendingUp } from "lucide-react";
import { useState } from "react";
import AppShell from "../components/AppShell";
import ProgressBar from "../components/ProgressBar";
import SectionHeader from "../components/SectionHeader";
import { storage } from "../services/storage";
import { calculateJobReadiness } from "../utils/predictor";

const statusStyles = {
  Low: "bg-rose-500/15 text-rose-500 dark:text-rose-300",
  Medium: "bg-amber-500/15 text-amber-500 dark:text-amber-300",
  High: "bg-emerald-500/15 text-emerald-500 dark:text-emerald-300",
};

export default function JobReadinessPage({ hideShell = false }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const generatePrediction = async () => {
    setLoading(true);
    try {
      const data = {
        academics: storage.getFiles("academics"),
        resume: storage.getFiles("resume"),
        certificate: storage.getFiles("certificate"),
        github: storage.getGithub(),
        linkedin: storage.getLinkedIn(),
        platform: storage.getPlatform(),
        academicsAnalysis: storage.getAnalysis("academicsAnalysis"),
        resumeAnalysis: storage.getAnalysis("resumeAnalysis"),
        certificateAnalysis: storage.getAnalysis("certificateAnalysis"),
        githubAnalysis: storage.getAnalysis("githubAnalysis"),
      };

      setResult(calculateJobReadiness(data));
    } finally {
      setLoading(false);
    }
  };

  const innerLayout = (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="glass rounded-[28px] p-6">
        <SectionHeader
          title="Predict selection chance"
          description="This mock predictor analyzes uploaded documents, certificates, resume presence, and linked profiles."
        />
        <div className="rounded-[24px] bg-gradient-to-br from-primary/15 to-secondary/10 p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-white/60 p-3 text-primary dark:bg-slate-900/50 dark:text-indigo-300">
              <BriefcaseBusiness size={28} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                Check Job Readiness
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Run the prediction after updating your portfolio sections for a fresh readiness estimate.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={generatePrediction}
            disabled={loading}
            className="mt-6 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:opacity-70"
          >
            {loading ? "Checking..." : "Check Job Readiness"}
          </button>
        </div>

        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-[24px] border border-slate-200/70 bg-white/60 p-6 dark:border-slate-700/60 dark:bg-slate-900/30"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Predicted score</p>
                <h4 className="mt-2 text-5xl font-black text-slate-900 dark:text-white">
                  {result.score}%
                </h4>
              </div>
              <span className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusStyles[result.status]}`}>
                {result.status} readiness
              </span>
            </div>
            <div className="mt-6">
              <ProgressBar value={result.score} />
            </div>
          </motion.div>
        ) : null}
      </section>

      <section className="space-y-4">
        <div className="glass rounded-[28px] p-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-primary" size={22} />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Suggestions</h3>
          </div>
          <div className="mt-5 space-y-3">
            {(result?.suggestions || [
              "Upload academic PDFs and resume files to activate more scoring inputs.",
              "Add GitHub and LinkedIn links for a fuller professional profile.",
              "Use certificates and platform links to improve your portfolio depth.",
            ]).map((suggestion) => (
              <div
                key={suggestion}
                className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-sm text-slate-600 dark:border-slate-700/60 dark:bg-slate-900/30 dark:text-slate-300"
              >
                {suggestion}
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Selection status",
              value: result?.status || "Pending",
              icon: result ? CheckCircle2 : CircleDashed,
            },
            {
              title: "Portfolio momentum",
              value: result ? `${Math.max(1, Math.round(result.score / 10))}/10` : "0/10",
              icon: TrendingUp,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="glass rounded-2xl p-5">
                <Icon className="text-primary" size={20} />
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{card.title}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );

  if (hideShell) {
    return innerLayout;
  }

  return (
    <AppShell
      title="Job Readiness Prediction"
      description="Estimate your interview readiness using portfolio completeness and profile presence."
    >
      {innerLayout}
    </AppShell>
  );
}
