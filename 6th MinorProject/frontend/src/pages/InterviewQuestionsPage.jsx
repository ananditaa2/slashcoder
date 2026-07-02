import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Search, CheckCircle2 } from "lucide-react";
import AppShell from "../components/AppShell";
import { interviewQuestions } from "../data/questions";

const difficultyColors = {
  Easy: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Medium: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Hard: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

export default function InterviewQuestionsPage({ hideShell = false }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All");

  const topics = ["All", ...new Set(interviewQuestions.map((q) => q.topic))];

  const filteredQuestions = interviewQuestions.filter((q) => {
    const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase()) || q.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTopic = selectedTopic === "All" || q.topic === selectedTopic;
    return matchesSearch && matchesTopic;
  });

  const getResourceLink = (description) => {
    const match = description.match(/https?:\/\/[^\s]+/);
    return match ? match[0] : "#";
  };

  const innerLayout = (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white dark:focus:bg-slate-900"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedTopic === topic
                  ? "bg-primary text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredQuestions.map((q, index) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            key={q.pid}
            className="group flex flex-col justify-between rounded-[24px] border border-slate-200/70 bg-white/60 p-5 transition-all hover:border-primary/30 hover:bg-white hover:shadow-xl hover:shadow-primary/5 dark:border-slate-700/60 dark:bg-slate-900/30 dark:hover:bg-slate-900/50"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {q.topic}
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    difficultyColors[q.difficulty] || difficultyColors.Medium
                  }`}
                >
                  {q.difficulty}
                </span>
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">
                {q.title}
              </h3>
              <div className="mb-4 text-sm text-slate-600 line-clamp-3 dark:text-slate-400">
                {q.description.split('\n').map((line, i) => (
                   <p key={i} className="mb-1">{line}</p>
                ))}
              </div>
            </div>
            
            <a 
              href={getResourceLink(q.description)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <BookOpen size={16} />
              Practice Problem
            </a>
          </motion.div>
        ))}
        {filteredQuestions.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <p className="text-slate-500 dark:text-slate-400">No interview questions found.</p>
          </div>
        )}
      </div>
    </div>
  );

  if (hideShell) {
    return innerLayout;
  }

  return (
    <AppShell
      title="Interview Prep"
      description="Practice competitive programming and DSA questions for your placements."
    >
      {innerLayout}
    </AppShell>
  );
}
