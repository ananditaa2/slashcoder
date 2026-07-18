import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, LoaderCircle, Sparkles, X } from "lucide-react";
import { useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import FilePreviewCard from "../components/FilePreviewCard";
import PageActions from "../components/PageActions";
import SectionHeader from "../components/SectionHeader";
import UploadBox from "../components/UploadBox";
import { useToast } from "../context/ToastContext";
import { storage } from "../services/storage";

export default function DocumentLibraryPage({
  storageKey,
  title,
  description,
  uploadLabel,
  emptyTitle,
  emptyDescription,
  analysisConfig,
  hideShell = false,
  buttonClass = "bg-primary hover:bg-indigo-600",
}) {
  const { showToast } = useToast();
  const [files, setFiles] = useState(() => storage.getFiles(storageKey));
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(() =>
    analysisConfig?.resultStorageKey ? storage.getAnalysis(analysisConfig.resultStorageKey) : null,
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleUpload = async (incomingFiles) => {
    const nextFiles = [...incomingFiles, ...files];
    setFiles(nextFiles);
    storage.setFiles(storageKey, nextFiles);
  };

  const handleDelete = async (id) => {
    try {
      const nextFiles = files.filter((file) => file.id !== id);
      setFiles(nextFiles);
      storage.setFiles(storageKey, nextFiles);
      if (analysisConfig?.resultStorageKey) {
        setAnalysisResult(null);
        storage.setAnalysis(analysisConfig.resultStorageKey, null);
      }
      showToast({
        type: "success",
        title: "File removed",
        message: "The document was deleted from local storage.",
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Delete failed",
        message: error.message,
      });
    }
  };

  const handleAnalyze = async () => {
    if (!analysisConfig || !files.length) return;
    setIsAnalyzing(true);
    try {
      const result = await analysisConfig.analyze(files);
      setAnalysisResult(result);
      storage.setAnalysis(analysisConfig.resultStorageKey, result);
      showToast({
        type: "success",
        title: analysisConfig.successTitle || "Analysis complete",
        message: analysisConfig.successMessage || "The backend analysis finished successfully.",
      });
    } catch (error) {
      showToast({
        type: "error",
        title: analysisConfig.errorTitle || "Analysis failed",
        message: error.message,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const innerLayout = (
    <>
      <SectionHeader
        title={`Upload ${uploadLabel}`}
        description={`Drag and drop multiple PDF files, store them locally, and keep your ${uploadLabel.toLowerCase()} library updated.`}
      />
      <UploadBox label={uploadLabel} onUpload={handleUpload} />

      <section className="mt-6">
        <SectionHeader
          title="Uploaded Files"
          description="Each PDF is stored in localStorage so it remains available after page refresh."
        />

        {files.length ? (
          <AnimatePresence>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {files.map((file) => (
                <FilePreviewCard key={file.id} file={file} onDelete={handleDelete} onPreview={setSelectedFile} />
              ))}
            </div>
          </AnimatePresence>
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        )}
      </section>

      {analysisConfig ? (
        <section className="mt-6">
          <div className="glass rounded-[28px] p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  <Sparkles size={14} />
                  Backend Analysis
                </p>
                <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {analysisConfig.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {analysisConfig.description}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!files.length || isAnalyzing}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonClass}`}
              >
                {isAnalyzing ? <LoaderCircle className="animate-spin" size={16} /> : <Sparkles size={16} />}
                {isAnalyzing ? "Analyzing..." : analysisConfig.buttonLabel}
              </button>
            </div>

            <div className="mt-6">
              {analysisResult ? (
                analysisConfig.renderResult(analysisResult)
              ) : (
                <EmptyState
                  title={analysisConfig.emptyTitle}
                  description={analysisConfig.emptyDescription}
                />
              )}
            </div>
          </div>
        </section>
      ) : null}

      <AnimatePresence>
        {selectedFile ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 p-4"
          >
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.98 }}
              className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-slate-200/20 bg-white shadow-2xl dark:bg-slate-950"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-4 dark:border-slate-800">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
                    {selectedFile.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">In-app PDF preview</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={selectedFile.dataUrl || selectedFile.url}
                    download={selectedFile.name}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ExternalLink size={16} />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="rounded-xl border border-slate-200/70 bg-white p-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 bg-slate-100 p-3 dark:bg-slate-900">
                <object
                  data={selectedFile.dataUrl || selectedFile.url}
                  type="application/pdf"
                  className="h-full w-full rounded-2xl bg-white dark:bg-slate-950"
                >
                  <iframe
                    title={selectedFile.name}
                    src={selectedFile.dataUrl || selectedFile.url}
                    className="h-full w-full rounded-2xl border-0 bg-white dark:bg-slate-950"
                  />
                </object>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );

  if (hideShell) {
    return innerLayout;
  }

  return (
    <AppShell title={title} description={description} actions={<PageActions />}>
      {innerLayout}
    </AppShell>
  );
}
