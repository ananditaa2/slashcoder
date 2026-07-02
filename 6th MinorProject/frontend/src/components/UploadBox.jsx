import { motion } from "framer-motion";
import { LoaderCircle, UploadCloud } from "lucide-react";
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
      className={`glass rounded-2xl border border-dashed p-6 text-center transition ${
        isDragging
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
          : "border-slate-300/60 dark:border-slate-600/70"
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
        <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 p-4 text-primary dark:text-indigo-300">
          {isUploading ? <LoaderCircle className="animate-spin" size={28} /> : <UploadCloud size={28} />}
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
          Drag and drop PDF files
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Upload {label.toLowerCase()} documents with drag-and-drop or pick them manually.
        </p>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="mt-5 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isUploading ? "Uploading..." : "Choose PDF Files"}
        </button>
      </div>
    </motion.div>
  );
}
