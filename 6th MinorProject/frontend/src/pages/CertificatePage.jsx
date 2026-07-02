import DocumentLibraryPage from "./DocumentLibraryPage";
import MetricPill from "../components/MetricPill";
import { backendApi } from "../services/backendApi";
import { dataUrlToFile } from "../utils/file";

export default function CertificatePage() {
  const analysisConfig = {
    title: "Certificate Verification Analysis",
    description: "Run backend verification to score certificate quality, provider tier, and verification status.",
    buttonLabel: "Analyze Certificates",
    resultStorageKey: "certificateAnalysis",
    successTitle: "Certificate analysis ready",
    emptyTitle: "No certificate analysis yet",
    emptyDescription: "Upload your certificates, then run the backend verification.",
    analyze: async (files) => {
      const payloadFiles = await Promise.all(
        files.map((file) => dataUrlToFile(file.dataUrl, file.name, file.type)),
      );
      return backendApi.analyzeCertificates(payloadFiles);
    },
    renderResult: (result) => (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <MetricPill label="Average Score" value={result.score} tone="primary" />
          <MetricPill label="Total Score" value={result.totalScore} tone="success" />
          <MetricPill
            label="Verified"
            value={result.certificates?.filter((item) => item.status === "VERIFIED").length || 0}
            tone="warning"
          />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{result.summary}</p>
        <div className="space-y-3">
          {result.certificates?.map((item) => (
            <div key={item.fileName} className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.fileName}</p>
                <MetricPill label="Status" value={item.status} tone={item.status === "VERIFIED" ? "success" : "danger"} />
                <MetricPill label="Tier" value={item.providerTier} tone="neutral" />
                <MetricPill label="Score" value={item.score} tone="primary" />
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Provider: {item.provider}</p>
              <div className="mt-2 space-y-1">
                {(item.notes || []).map((note) => (
                  <p key={note} className="text-sm text-slate-600 dark:text-slate-300">
                    {note}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  };

  return (
    <DocumentLibraryPage
      storageKey="certificate"
      title="Certificate"
      description="Organize your certifications and showcase upskilling milestones."
      uploadLabel="Certificate PDFs"
      emptyTitle="No certificates uploaded yet"
      emptyDescription="Add your certificates to strengthen your credibility and improve the readiness score."
      analysisConfig={analysisConfig}
    />
  );
}
