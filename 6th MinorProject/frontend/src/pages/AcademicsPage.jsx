import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import AppShell from "../components/AppShell";
import DocumentLibraryPage from "./DocumentLibraryPage";
import JobReadinessPage from "./JobReadinessPage";
import InterviewQuestionsPage from "./InterviewQuestionsPage";
import MetricPill from "../components/MetricPill";
import { backendApi } from "../services/backendApi";
import { dataUrlToFile } from "../utils/file";

export default function AcademicsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("academics");

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  const analysisConfig = {
    title: "Academic Strength Analysis",
    description: "Send uploaded marksheets to the imported backend and calculate CGPA, backlog detection, and academic trend.",
    buttonLabel: "Analyze Academics",
    resultStorageKey: "academicsAnalysis",
    successTitle: "Academic analysis ready",
    emptyTitle: "No academic analysis yet",
    emptyDescription: "Upload one or more marksheets, then run the backend analysis.",
    analyze: async (files) => {
      const payloadFiles = await Promise.all(
        files.map((file) => dataUrlToFile(file.dataUrl, file.name, file.type)),
      );
      return backendApi.analyzeAcademics(payloadFiles);
    },
    renderResult: (result) => (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <MetricPill label="CGPA" value={`${result.cgpa}/${result.scale}`} tone="primary" />
          <MetricPill label="Score" value={result.score} tone="success" />
          <MetricPill label="Trend" value={result.trend} tone="neutral" />
          <MetricPill
            label="Backlogs"
            value={result.hasBacklogs ? result.backlogCount : "0"}
            tone={result.hasBacklogs ? "danger" : "success"}
          />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{result.summary}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {result.semesters?.map((semester) => (
            <div key={semester.semester} className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/30">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Semester {semester.semester}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                SGPA: {semester.sgpa}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Status: {semester.has_backlog ? "Active backlog" : "Clear"}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
  };

  return (
    <AppShell
      title="Academics & Placement"
      description="Manage your academic records, marksheets, and evaluate your placement readiness score."
    >
      <div className="mb-6 flex border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("academics")}
          className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
            activeTab === "academics"
              ? "border-primary text-primary"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Academics Documents
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("readiness")}
          className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
            activeTab === "readiness"
              ? "border-primary text-primary"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Placement Readiness
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("interview")}
          className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
            activeTab === "interview"
              ? "border-primary text-primary"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Interview Prep
        </button>
      </div>

      {activeTab === "academics" ? (
        <DocumentLibraryPage
          storageKey="academics"
          title="Academics"
          description="Upload marksheets, transcripts, or academic PDFs to build a strong academic section."
          uploadLabel="Academic Documents"
          emptyTitle="No academic files uploaded yet"
          emptyDescription="Start by adding transcripts, scorecards, or semester results in PDF format."
          analysisConfig={analysisConfig}
          hideShell={true}
        />
      ) : activeTab === "readiness" ? (
        <JobReadinessPage hideShell={true} />
      ) : (
        <InterviewQuestionsPage hideShell={true} />
      )}
    </AppShell>
  );
}
