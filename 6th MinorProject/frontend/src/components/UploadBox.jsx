import { motion } from "framer-motion";
import { LoaderCircle, UploadCloud, Info, FileText } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "../context/ToastContext";
import { serializePdfFiles, validatePdf } from "../utils/file";

export default function UploadBox({ label, onUpload }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { showToast } = useToast();

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const invalidFile = files.find((file) => !validatePdf(file));
    if (invalidFile) {
      showToast({
        type: "error",
        title: "Only PDF files allowed",
        message: `${invalidFile.name} is not a PDF document.`,
      });
      return;
    }

    setIsUploading(true);
    try {
      const serialized = await serializePdfFiles(files);
      await onUpload(serialized);
      showToast({
        type: "success",
        title: "Upload complete",
        message: `${files.length} file${files.length > 1 ? "s" : ""} added to ${label}.`,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Upload failed",
        message: error.message || "Something went wrong while uploading the PDF files.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <motion.div
      layout
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={`bg-white border border-dashed rounded-[24px] p-8 text-center transition-all ${
        isDragging
          ? "border-red-500 bg-red-50/50 dark:bg-red-950/10"
          : "border-red-200 dark:border-slate-800"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-4">
          {isUploading ? <LoaderCircle className="animate-spin" size={28} /> : <UploadCloud size={28} />}
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Drag and drop PDF files here
        </h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Upload {label.toLowerCase()} documents with drag-and-drop or pick them manually.
        </p>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <FileText size={16} />
          {isUploading ? "Uploading..." : "Choose PDF Files"}
        </button>
      </div>
    </motion.div>
    <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
      <Info size={14} className="shrink-0" />
      <span>Supported format: PDF &bull; You can upload multiple files at once</span>
    </div>
    </>
  );
}
