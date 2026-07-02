import { Linkedin, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LinkPreviewCard from "../components/LinkPreviewCard";
import PageActions from "../components/PageActions";
import SectionHeader from "../components/SectionHeader";
import { useToast } from "../context/ToastContext";
import { fetchLinkedInProfile } from "../services/mockProfiles";
import { storage } from "../services/storage";

export default function LinkedInPage() {
  const [url, setUrl] = useState(() => storage.getLinkedIn()?.url || "");
  const [profile, setProfile] = useState(() => storage.getLinkedIn());
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleFetch = async (event) => {
    event.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    try {
      const data = await fetchLinkedInProfile(url.trim());
      setProfile(data);
      storage.setLinkedIn(data);
      showToast({
        type: "success",
        title: "LinkedIn linked",
        message: `${data.name}'s profile summary is now available.`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Invalid LinkedIn URL",
        message: error.message || "Please enter a valid LinkedIn profile URL.",
      });
    } finally {
      setLoading(false);
    }
  };

  const clearProfile = async () => {
    setProfile(null);
    setUrl("");
    storage.setLinkedIn(null);
  };

  return (
    <AppShell title="LinkedIn" description="Showcase your professional headline and profile identity." actions={<PageActions />}>
      <SectionHeader
        title="Connect LinkedIn"
        description="Use a LinkedIn URL to generate a clean preview card with profile details."
      />
      <form onSubmit={handleFetch} className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.linkedin.com/in/your-profile"
            className="flex-1 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-70"
          >
            {loading ? <LoaderCircle className="animate-spin" size={16} /> : <Linkedin size={16} />}
            {loading ? "Fetching..." : "Fetch Profile"}
          </button>
        </div>
      </form>

      <section className="mt-6">
        {profile ? (
          <LinkPreviewCard
            title={profile.name}
            subtitle={profile.headline}
            image={profile.profileImage}
            meta={
              <a
                href={profile.url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-primary hover:text-indigo-400"
              >
                View LinkedIn URL
              </a>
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
        ) : (
          <EmptyState
            title="No LinkedIn profile linked"
            description="Link your LinkedIn profile to improve professional presence and prediction quality."
          />
        )}
      </section>
    </AppShell>
  );
}
