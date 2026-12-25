
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FaCloudUploadAlt,
  FaFilePdf,
  FaCheckCircle,
  FaShieldAlt,
  FaTimes,
} from "react-icons/fa";
import {
  FiUploadCloud,
  FiFileText,
  FiRefreshCw,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

function UploadCard({ setFileName, setRecentFiles }) {
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [progress, setProgress] = useState(0);

  const colors = {
    panel: darkMode
      ? "border-[#382d24] bg-[#171411]"
      : "border-[#e8ddd2] bg-white",
    surface: darkMode
      ? "border-[#382d24] bg-[#100e0c]"
      : "border-[#eee5dc] bg-[#faf8f5]",
    heading: darkMode ? "text-[#eee8e1]" : "text-[#302820]",
    text: darkMode ? "text-[#a69a8e]" : "text-[#8a7969]",
    muted: darkMode ? "text-[#80746a]" : "text-[#a09183]",
    accent: "text-[#c49a77]",
    border: darkMode ? "border-[#382d24]" : "border-[#e8ddd2]",
  };

  const handleUpload = async (file) => {
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      toast.error("Please upload a valid PDF file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size must be less than 20 MB.");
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
            setProgress(
              Math.round((event.loaded * 100) / event.total)
            );
          }
        },
      });

      const uploadedFileName = res.data?.filename || file.name;

      setFileName(uploadedFileName);

      if (setRecentFiles) {
        setRecentFiles((prev) => {
          const oldFiles = Array.isArray(prev) ? prev : [];

          const filtered = oldFiles.filter((item) => {
            const name =
              typeof item === "string" ? item : item?.filename;

            return name !== uploadedFileName;
          });

          return [uploadedFileName, ...filtered].slice(0, 6);
        });
      }

      setProgress(100);
      setUploaded(true);

      toast.success("PDF uploaded successfully!");
    } catch (error) {
      console.error(
        "Upload Error:",
        error.response?.data || error
      );

      const message =
        error.response?.data?.detail || "Upload failed!";

      toast.error(message);
      setUploaded(false);
    } finally {
      setUploading(false);
    }
  };

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open,
  } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        handleUpload(acceptedFiles[0]);
      }
    },
    onDropRejected: (fileRejections) => {
      const error = fileRejections[0]?.errors[0];

      if (error?.code === "file-too-large") {
        toast.error("File size must be less than 20 MB.");
      } else {
        toast.error("Only PDF files are supported.");
      }
    },
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxSize: MAX_FILE_SIZE,
    disabled: uploading,
    noClick: true,
    noKeyboard: true,
  });

  const formatFileSize = (size) => {
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(2)} MB`
      : `${(size / 1024).toFixed(1)} KB`;
  };

  const removeFile = () => {
    if (uploading) return;

    setSelectedFile(null);
    setUploaded(false);
    setProgress(0);
  };

  return (
    <section
      className={`overflow-hidden rounded-3xl border shadow-xl shadow-black/5 ${colors.panel}`}
    >
      {/* HEADER */}
      <div
        className={`flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 ${colors.border}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a47755]/25 bg-[#a47755]/10 text-[#c49a77]">
            <FaFilePdf size={21} />
          </div>

          <div>
            <h2 className={`text-base font-bold sm:text-lg ${colors.heading}`}>
              Upload Documents
            </h2>
            <p className={`mt-1 text-xs ${colors.text}`}>
              Add documents to your AI workspace
            </p>
          </div>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
          <FaShieldAlt className="text-emerald-500" size={12} />
          <span className="text-[11px] font-semibold text-emerald-500">
            Secure Upload
          </span>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-7">
        {/* DROP ZONE */}
        <div
          {...getRootProps()}
          className={`group relative overflow-hidden rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-all duration-300 sm:py-14 ${
            isDragActive
              ? "scale-[1.01] border-[#c49a77] bg-[#a47755]/15"
              : darkMode
                ? "border-[#493b30] bg-[#100e0c] hover:border-[#a47755] hover:bg-[#211a14]"
                : "border-[#ddcbbb] bg-[#faf8f5] hover:border-[#a47755] hover:bg-[#f5eee7]"
          } ${uploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input {...getInputProps()} />

          <div
            className={`mx-auto mb-5 flex h-[76px] w-[76px] items-center justify-center rounded-3xl border transition-all duration-300 group-hover:-translate-y-1 ${
              isDragActive
                ? "scale-110 border-[#c49a77] bg-[#a47755]/20"
                : "border-[#a47755]/25 bg-[#a47755]/10"
            }`}
          >
            {isDragActive ? (
              <FiUploadCloud className="text-4xl text-[#c49a77]" />
            ) : (
              <FaCloudUploadAlt className="text-4xl text-[#c49a77]" />
            )}
          </div>

          <h3 className={`text-lg font-bold sm:text-xl ${colors.heading}`}>
            {isDragActive
              ? "Drop your PDF here"
              : "Drag and drop your PDF"}
          </h3>

          <p className={`mx-auto mt-2 max-w-sm text-sm ${colors.text}`}>
            Upload your document and start exploring its contents with AI.
          </p>

          <button
            type="button"
            onClick={open}
            disabled={uploading}
            className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#805333] to-[#b98760] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#805333]/20 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiUploadCloud size={18} />
            Browse PDF
          </button>

          <div className={`mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] ${colors.muted}`}>
            <span className="flex items-center gap-1.5">
              <FiFileText size={14} />
              PDF format
            </span>
            <span>•</span>
            <span>Maximum 20 MB</span>
            <span>•</span>
            <span>Single file</span>
          </div>
        </div>

        {/* SELECTED FILE */}
        {selectedFile && (
          <div
            className={`animate-page-enter rounded-2xl border p-4 ${colors.surface} ${colors.border}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
                <FaFilePdf className="text-xl text-red-400" />
              </div>

              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-semibold ${colors.heading}`}>
                  {selectedFile.name}
                </p>
                <p className={`mt-1 text-xs ${colors.text}`}>
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>

              {uploaded && !uploading ? (
                <FaCheckCircle className="shrink-0 text-xl text-emerald-500" />
              ) : !uploading ? (
                <button
                  type="button"
                  onClick={removeFile}
                  aria-label="Remove selected file"
                  className={`rounded-lg p-2 transition-colors hover:bg-red-500/10 hover:text-red-500 ${colors.text}`}
                >
                  <FaTimes />
                </button>
              ) : (
                <FiRefreshCw className="shrink-0 animate-spin text-lg text-[#c49a77]" />
              )}
            </div>
          </div>
        )}

        {/* UPLOAD PROGRESS */}
        {uploading && (
          <div className={`animate-page-enter rounded-2xl border p-4 ${colors.surface} ${colors.border}`}>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiUploadCloud className="text-[#c49a77]" />
                <span className={`text-xs font-semibold ${colors.heading}`}>
                  Uploading document...
                </span>
              </div>

              <span className="text-xs font-bold text-[#c49a77]">
                {progress}%
              </span>
            </div>

            <div className={`h-2 overflow-hidden rounded-full ${darkMode ? "bg-[#382d24]" : "bg-[#eadfd4]"}`}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#805333] to-[#d6a77d] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className={`mt-2 text-[11px] ${colors.text}`}>
              Please wait while your document is being uploaded.
            </p>
          </div>
        )}

        {/* SUCCESS */}
        {uploaded && !uploading && (
          <div className="animate-page-enter flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
            <FaCheckCircle className="mt-0.5 shrink-0 text-lg text-emerald-500" />

            <div>
              <p className="text-sm font-semibold text-emerald-500">
                Document uploaded successfully!
              </p>
              <p className={`mt-1 text-xs leading-5 ${colors.text}`}>
                Your document is ready for AI-powered conversations.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className={`flex items-center justify-center gap-2 border-t px-4 py-4 ${colors.border}`}>
        <FaShieldAlt className="text-[#a47755]" size={12} />
        <p className={`text-[11px] ${colors.text}`}>
          Your documents are handled through your authenticated workspace.
        </p>
      </div>
    </section>
  );
}

export default UploadCard;
