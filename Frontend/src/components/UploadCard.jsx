import { useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FaCloudUploadAlt,
  FaFilePdf,
  FaCheckCircle,
  FaShieldAlt,
} from "react-icons/fa";
import { FiUploadCloud } from "react-icons/fi";
import { HiOutlineDocumentText } from "react-icons/hi";
import toast from "react-hot-toast";
import api from "../services/api";

function UploadCard({ setFileName, setRecentFiles, darkMode = true }) {
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [progress, setProgress] = useState(0);

  const onDrop = async (acceptedFiles) => {
    if (!acceptedFiles || acceptedFiles.length === 0) {
      return;
    }

    const file = acceptedFiles[0];

    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      return;
    }

    setSelectedFile(file);
    setUploading(true);
    setUploaded(false);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post("/upload", formData, {
        onUploadProgress: (event) => {
          if (event.total) {
            setProgress(Math.round((event.loaded * 100) / event.total));
          }
        },
      });

      const uploadedFileName = res.data?.filename || file.name;

      setFileName(uploadedFileName);

      setRecentFiles((prev) => {
        const oldFiles = Array.isArray(prev) ? prev : [];

        const filtered = oldFiles.filter((item) => {
          const name = typeof item === "string" ? item : item?.filename;
          return name !== uploadedFileName;
        });

        return [uploadedFileName, ...filtered].slice(0, 6);
      });

      setProgress(100);
      setUploaded(true);

      toast.success("PDF uploaded successfully!");
    } catch (error) {
      console.error("Upload Error:", error.response?.data || error);

      const message = error.response?.data?.detail || "Upload failed!";

      toast.error(message);
      setUploaded(false);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
    },
    disabled: uploading,
    noClick: true,
    noKeyboard: true,
  });

  const theme = {
    section: darkMode
      ? "bg-[#111522] border-white/[0.07]"
      : "bg-white border-slate-200 shadow-sm",
    heading: darkMode ? "text-white" : "text-slate-900",
    primary: darkMode ? "text-slate-200" : "text-slate-800",
    secondary: darkMode ? "text-slate-400" : "text-slate-600",
    muted: darkMode ? "text-slate-500" : "text-slate-500",
    divider: darkMode ? "border-white/[0.07]" : "border-slate-200",
    fileCard: darkMode
      ? "bg-white/[0.025] border-white/[0.08]"
      : "bg-slate-50 border-slate-200",
    dropZone: darkMode
      ? "border-slate-700 bg-[#0b1020] hover:border-indigo-500/60 hover:bg-indigo-500/[0.035]"
      : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/60",
    progressBg: darkMode ? "bg-slate-800" : "bg-slate-200",
  };

  return (
    <section className={`overflow-hidden rounded-xl border ${theme.section}`}>
      {/* HEADER */}
      <div
        className={`flex flex-col gap-3 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${theme.divider}`}
      >
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <FaFilePdf size={18} />
            </div>

            <div>
              <h2 className={`text-base sm:text-lg font-bold ${theme.heading}`}>
                Upload Documents
              </h2>

              <p className={`text-xs mt-1 ${theme.muted}`}>
                Add your knowledge to the AI workspace
              </p>
            </div>
          </div>

          <p className={`mt-3 text-xs ${theme.secondary}`}>
            Upload PDF documents and start asking intelligent questions.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-500/15 bg-emerald-500/[0.06] px-3 py-2">
          <FaShieldAlt className="text-emerald-500" size={12} />
          <span className="text-[11px] font-semibold text-emerald-500">
            Secure Upload
          </span>
        </div>
      </div>

      {/* DROP ZONE */}
      <div className="p-4 sm:p-6">
        <div
          {...getRootProps()}
          className={`relative overflow-hidden rounded-xl border-2 border-dashed px-4 py-10 text-center transition-all duration-300 sm:py-12 ${
            isDragActive ? "border-indigo-400 bg-indigo-500/10" : theme.dropZone
          } ${uploading ? "pointer-events-none opacity-70" : ""}`}
        >
          <input {...getInputProps()} />

          {/* Upload Icon */}
          <div
            className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-300 ${
              isDragActive
                ? "border-indigo-400/40 bg-indigo-500/20 scale-110"
                : "border-indigo-500/20 bg-indigo-500/10"
            }`}
          >
            {isDragActive ? (
              <FiUploadCloud className="text-3xl text-indigo-500" />
            ) : (
              <FaCloudUploadAlt className="text-3xl text-indigo-400" />
            )}
          </div>

          {/* Heading */}
          <h3 className={`text-lg sm:text-xl font-bold ${theme.heading}`}>
            {isDragActive ? "Drop your PDF here" : "Drag and drop your PDF"}
          </h3>

          <p className={`mt-2 text-sm ${theme.secondary}`}>
            Or browse files from your computer
          </p>

          {/* Browse Button */}
          <button
            type="button"
            onClick={open}
            disabled={uploading}
            className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 transition-all duration-200 hover:brightness-110 hover:shadow-indigo-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiUploadCloud size={17} />
            Browse PDF
          </button>

          <div
            className={`mt-5 flex items-center justify-center gap-2 text-[11px] ${theme.muted}`}
          >
            <HiOutlineDocumentText size={15} />
            Supported format: PDF
          </div>
        </div>

        {/* SELECTED FILE */}
        {selectedFile && (
          <div
            className={`mt-5 flex items-center gap-3 rounded-xl border p-4 ${theme.fileCard}`}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/15 bg-red-500/10">
              <FaFilePdf className="text-red-400" size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm font-semibold ${theme.primary}`}>
                {selectedFile.name}
              </p>

              <p className={`mt-1 text-xs ${theme.muted}`}>
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            {uploaded && !uploading && (
              <FaCheckCircle className="shrink-0 text-emerald-500" size={21} />
            )}
          </div>
        )}

        {/* UPLOAD PROGRESS */}
        {uploading && (
          <div
            className={`mt-5 rounded-xl border border-indigo-500/15 p-4 ${
              darkMode ? "bg-indigo-500/[0.04]" : "bg-indigo-50"
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiUploadCloud className="text-indigo-500" />
                <span className={`text-xs font-semibold ${theme.primary}`}>
                  Uploading document...
                </span>
              </div>

              <span className="text-xs font-bold text-indigo-500">
                {progress}%
              </span>
            </div>

            <div
              className={`h-2 overflow-hidden rounded-full ${theme.progressBg}`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* SUCCESS */}
        {uploaded && !uploading && (
          <div
            className={`mt-5 flex items-center gap-3 rounded-xl border border-emerald-500/20 p-4 ${
              darkMode ? "bg-emerald-500/[0.05]" : "bg-emerald-50"
            }`}
          >
            <FaCheckCircle className="shrink-0 text-emerald-500" size={19} />

            <div>
              <p className="text-sm font-semibold text-emerald-600">
                Document uploaded successfully!
              </p>

              <p className={`mt-1 text-xs ${theme.secondary}`}>
                Your document is ready for AI-powered conversations.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default UploadCard;
