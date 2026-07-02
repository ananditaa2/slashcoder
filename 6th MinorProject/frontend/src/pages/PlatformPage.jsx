import { ExternalLink, Link2, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import PageActions from "../components/PageActions";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../context/ToastContext";
import { fetchPlatformPreview } from "../services/mockProfiles";
import { storage } from "../services/storage";

export default function PlatformPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [platforms, setPlatforms] = useState(() => storage.getPlatform());
  const { showToast } = useToast();

  const handleAdd = async (event) => {
    event.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    try {
      const data = await fetchPlatformPreview(url.trim());
      const next = [{ ...data, id: crypto.randomUUID() }, ...platforms];
      setPlatforms(next);
      storage.setPlatform(next);
      setUrl("");
      showToast({
        type: "success",
        title: "Platform link added",
        message: `${data.host} has been added to your portfolio links.`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Invalid link",
        message: error.message || "Please enter a valid platform URL.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const next = platforms.filter((item) => item.id !== id);
    setPlatforms(next);
    storage.setPlatform(next);
  };

  return (
    <AppShell title="Platform" description="Collect coding platform, portfolio, and community links in one place." actions={<PageActions />}>
      <SectionHeader
        title="Add platform link"
        description="Paste any professional or portfolio-related URL and store it as a quick preview card."
      />
      <form onSubmit={handleAdd} className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://leetcode.com/your-profile"
            className="flex-1 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-70"
          >
            {loading ? <LoaderCircle className="animate-spin" size={16} /> : <Link2 size={16} />}
            {loading ? "Adding..." : "Add Link"}
          </button>
        </div>
      </form>

      <section className="mt-6">
        {platforms.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {platforms.map((item) => (
              <div key={item.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                      {item.host}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-xl border border-rose-200/70 bg-rose-500/10 p-2 text-rose-600 dark:border-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                >
                  <ExternalLink size={16} />
                  Open link
                </a>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No platform links added"
            description="Add links from coding platforms, portfolio sites, or community profiles to enrich your portfolio."
          />
        )}
      </section>
    </AppShell>
  );
}
