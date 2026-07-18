import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import AppShell from "../components/AppShell";
import DocumentLibraryPage from "./DocumentLibraryPage";
import JobReadinessPage from "./JobReadinessPage";
import InterviewQuestionsPage from "./InterviewQuestionsPage";
import TeacherAuditPanel from "../components/TeacherAuditPanel";
import MetricPill from "../components/MetricPill";
import { backendApi } from "../services/backendApi";
import { dataUrlToFile } from "../utils/file";
import { ShieldCheck, User } from "lucide-react";

export default function AcademicsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("academics");
  const [role, setRole] = useState("student");
  const [refreshKey, setRefreshKey] = useState(0);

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

  const headerActions = activeTab === "academics" ? (
    <div className="flex gap-2">
      <button
        onClick={() => setRole("student")}
        className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all border ${
          role === "student"
            ? "bg-red-600 border-red-600 text-white shadow-md shadow-red-500/10"
            : "bg-white border-slate-200 text-slate-500 hover:text-red-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400"
        }`}
      >
        <User size={14} />
        Student View
      </button>
      <button
        onClick={() => setRole("teacher")}
        className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all border ${
          role === "teacher"
            ? "bg-red-600 border-red-600 text-white shadow-md shadow-red-500/10"
            : "bg-white border-slate-200 text-slate-500 hover:text-red-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400"
        }`}
      >
        <ShieldCheck size={14} />
        Teacher Audit
      </button>
    </div>
  ) : null;

  return (
    <AppShell
      title="Academics & Placement"
      description="Manage your academic records, marksheets, and evaluate your placement readiness score."
      actions={headerActions}
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 gap-4">
        <div className="flex border-b border-transparent">
          <button
            type="button"
            onClick={() => setActiveTab("academics")}
            className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
              activeTab === "academics"
                ? "border-red-600 text-red-600"
                : "border-transparent text-slate-500 hover:text-red-500 dark:hover:text-red-400"
            }`}
          >
            Academics Documents
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("readiness")}
            className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
              activeTab === "readiness"
                ? "border-red-600 text-red-600"
                : "border-transparent text-slate-500 hover:text-red-500 dark:hover:text-red-400"
            }`}
          >
            Placement Readiness
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("interview")}
            className={`pb-3 text-sm font-semibold transition-all border-b-2 px-4 ${
              activeTab === "interview"
                ? "border-red-600 text-red-600"
                : "border-transparent text-slate-500 hover:text-red-500 dark:hover:text-red-400"
            }`}
          >
            Interview Prep
          </button>
        </div>
      </div>

      {activeTab === "academics" ? (
        role === "student" ? (
          <DocumentLibraryPage
            key={refreshKey}
            storageKey="academics"
            title="Academics"
            description="Upload marksheets, transcripts, or academic PDFs to build a strong academic section."
            uploadLabel="Academic Documents"
            emptyTitle="No academic files uploaded yet"
            emptyDescription="Upload your marksheets, transcripts, and other academic documents to build your academic profile."
            analysisConfig={analysisConfig}
            hideShell={true}
            buttonClass="bg-red-600 hover:bg-red-700"
          />
        ) : (
          <TeacherAuditPanel key={refreshKey} onUpdate={() => setRefreshKey(prev => prev + 1)} />
        )
      ) : activeTab === "readiness" ? (
        <JobReadinessPage hideShell={true} />
      ) : (
        <InterviewQuestionsPage hideShell={true} />
      )}
    </AppShell>
  );
}
