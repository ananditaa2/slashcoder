import DocumentLibraryPage from "./DocumentLibraryPage";
import MetricPill from "../components/MetricPill";
import { backendApi } from "../services/backendApi";
import { dataUrlToFile } from "../utils/file";

export default function ResumePage() {
  const analysisConfig = {
    title: "Resume Readiness Analysis",
    description: "Use the imported backend to score ATS quality, SDE fit, overall readiness, and top improvements.",
    buttonLabel: "Analyze Resume",
    resultStorageKey: "resumeAnalysis",
    successTitle: "Resume analysis ready",
    emptyTitle: "No resume analysis yet",
    emptyDescription: "Upload your resume PDF, then run the backend analysis.",
    analyze: async (files) => {
      const latestFile = files[0];
      const payloadFile = await dataUrlToFile(latestFile.dataUrl, latestFile.name, latestFile.type);
      return backendApi.analyzeResume(payloadFile);
    },
    renderResult: (result) => (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <MetricPill label="ATS" value={result.ats?.score ?? 0} tone="primary" />
          <MetricPill label="SDE" value={result.sde?.score ?? 0} tone="warning" />
          <MetricPill label="Overall" value={result.overall?.score ?? 0} tone="success" />
          <MetricPill label="Verdict" value={result.overall?.verdict || "Pending"} tone="neutral" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{result.sde?.summary}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Strengths</p>
            <div className="mt-3 space-y-2">
              {(result.sde?.strengths || []).map((item) => (
                <p key={item} className="text-sm text-slate-600 dark:text-slate-300">
                  {item}
                </p>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Improvements</p>
            <div className="mt-3 space-y-2">
              {(result.topImprovements || result.suggestions || []).map((item) => (
                <p key={item} className="text-sm text-slate-600 dark:text-slate-300">
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
  };

  return (
    <DocumentLibraryPage
      storageKey="resume"
      title="Resume"
      description="Keep your resume versions ready and accessible for applications."
      uploadLabel="Resume PDFs"
      emptyTitle="No resumes available yet"
      emptyDescription="Upload one or more resume PDFs so recruiters and prediction logic can use them."
      analysisConfig={analysisConfig}
    />
  );
}
