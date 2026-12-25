
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FaCloudUploadAlt,
  FaFilePdf,
  FaShieldAlt,
  FaRobot,
} from "react-icons/fa";

import UploadCard from "../components/UploadCard";
import { useAppTheme } from "../context/ThemeContext";

function UploadPage() {
  const { activeSession, updateActiveSession } = useOutletContext();
  const { theme } = useAppTheme();

  const darkMode = theme === "dark";
  const [recentFiles, setRecentFiles] = useState([]);

  const secondary = darkMode
    ? "text-[#a18d7d]"
    : "text-[#907663]";

  const panel = darkMode
    ? "border-[#38291f] bg-[#17120f]"
    : "border-[#e8d9cc] bg-white";

  const handleFileName = (fileName) => {
    updateActiveSession({ fileName });
  };

  return (
    <section className="mx-auto w-full max-w-5xl animate-page-enter space-y-8">

      {/* HEADER */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#a87955]/30 bg-[#805333]/15 text-[#c18c62]">
          <FaCloudUploadAlt size={30} />
        </div>

        <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.2em] ${secondary}`}>
          Document workspace
        </p>

        <h1 className="text-2xl font-bold sm:text-3xl">
          Upload your documents
        </h1>

        <p className={`mx-auto mt-3 max-w-xl text-sm leading-6 ${secondary}`}>
          Upload a PDF and let DocuTrust AI help you understand,
          explore, and ask questions about its contents.
        </p>
      </div>

      {/* UPLOAD AREA */}
      <div className={`rounded-3xl border p-4 shadow-sm sm:p-8 ${panel}`}>
        <UploadCard
          setFileName={handleFileName}
          setRecentFiles={setRecentFiles}
        />
      </div>

      {/* INFORMATION */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <FaFilePdf className="mb-3 text-xl text-[#c18c62]" />
          <h3 className="text-sm font-semibold">PDF support</h3>
          <p className={`mt-2 text-xs leading-5 ${secondary}`}>
            Upload PDF documents for AI-powered analysis.
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <FaRobot className="mb-3 text-xl text-[#c18c62]" />
          <h3 className="text-sm font-semibold">AI document chat</h3>
          <p className={`mt-2 text-xs leading-5 ${secondary}`}>
            Ask questions and receive answers based on your documents.
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <FaShieldAlt className="mb-3 text-xl text-[#c18c62]" />
          <h3 className="text-sm font-semibold">Private workspace</h3>
          <p className={`mt-2 text-xs leading-5 ${secondary}`}>
            Access your documents through your authenticated account.
          </p>
        </div>

      </div>

    </section>
  );
}

export default UploadPage;
