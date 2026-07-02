import { Github, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LinkPreviewCard from "../components/LinkPreviewCard";
import MetricPill from "../components/MetricPill";
import PageActions from "../components/PageActions";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../context/ToastContext";
import { backendApi } from "../services/backendApi";
import { fetchGithubProfile } from "../services/mockProfiles";
import { storage } from "../services/storage";

export default function GithubPage() {
  const [url, setUrl] = useState(() => storage.getGithub()?.url || "");
  const [profile, setProfile] = useState(() => storage.getGithub());
  const [analysis, setAnalysis] = useState(() => storage.getAnalysis("githubAnalysis"));
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleFetch = async (event) => {
    event.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    try {
      const data = await fetchGithubProfile(url.trim());
      const analysisResult = await backendApi.analyzeGithub(data.username);
      setProfile(data);
      storage.setGithub(data);
      setAnalysis(analysisResult);
      storage.setAnalysis("githubAnalysis", analysisResult);
      showToast({
        type: "success",
        title: "GitHub linked",
        message: `${data.username}'s profile data is ready.`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Unable to fetch",
        message: error.message || "Please enter a valid GitHub profile URL.",
      });
    } finally {
      setLoading(false);
    }
  };

  const clearProfile = async () => {
    setProfile(null);
    setUrl("");
    setAnalysis(null);
    storage.setGithub(null);
    storage.setAnalysis("githubAnalysis", null);
  };

  return (
    <AppShell title="GitHub" description="Add your GitHub profile and reflect your builder identity." actions={<PageActions />}>
      <SectionHeader
        title="Connect GitHub"
        description="Paste a GitHub profile URL to pull in a mock profile card for your portfolio."
      />
      <form onSubmit={handleFetch} className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://github.com/your-username"
            className="flex-1 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-70"
          >
            {loading ? <LoaderCircle className="animate-spin" size={16} /> : <Github size={16} />}
            {loading ? "Fetching..." : "Fetch Profile"}
          </button>
        </div>
      </form>

      <section className="mt-6">
        {profile ? (
          <div className="space-y-4">
            <LinkPreviewCard
              title={profile.username}
              subtitle={profile.bio}
              image={profile.profileImage}
              meta={
                <div className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="rounded-full bg-slate-200/70 px-3 py-1 dark:bg-slate-800">
                    {profile.repoCount} repositories
                  </span>
                  <span className="rounded-full bg-slate-200/70 px-3 py-1 dark:bg-slate-800">
                    {profile.followers} followers
                  </span>
                </div>
              }
              actions={
                <button
                  type="button"
                  onClick={clearProfile}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200/70 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-600 dark:border-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              }
            />

            {analysis ? (
              <div className="glass rounded-2xl p-5">
                <div className="flex flex-wrap gap-3">
                  <MetricPill label="GitHub Score" value={analysis.githubScore} tone="primary" />
                  <MetricPill label="Top Projects" value={analysis.topProjects?.length || 0} tone="success" />
                </div>
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{analysis.summary}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Strengths</p>
                    <div className="mt-3 space-y-2">
                      {(analysis.strengths || []).map((item) => (
                        <p key={item} className="text-sm text-slate-600 dark:text-slate-300">{item}</p>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Weaknesses</p>
                    <div className="mt-3 space-y-2">
                      {(analysis.weaknesses || []).map((item) => (
                        <p key={item} className="text-sm text-slate-600 dark:text-slate-300">{item}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <EmptyState
            title="No GitHub profile linked"
            description="Add your GitHub URL to display repositories, followers, and a profile summary."
          />
        )}
      </section>
    </AppShell>
  );
}
