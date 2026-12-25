
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaFilePdf,
  FaSearch,
  FaDownload,
  FaEye,
  FaTrash,
  FaEdit,
  FaSync,
  FaTimes,
  FaCheck,
  FaFolderOpen,
  FaCloudUploadAlt,
} from "react-icons/fa";

import toast from "react-hot-toast";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

function DocumentsPage() {
  const navigate = useNavigate();
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [actionId, setActionId] = useState(null);

  const panel = darkMode
    ? "border-[#30251d] bg-[#17120f] text-[#eee5dc]"
    : "border-[#e8ddd3] bg-white text-[#34271e]";

  const secondary = darkMode
    ? "text-[#a18d7d]"
    : "text-[#907663]";

  const fetchDocuments = async () => {
    try {
      setLoading(true);

      const response = await API.get("/documents");
      setDocuments(response.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const getDocumentId = (document) =>
    document.id ?? document.document_id;

  const getDocumentName = (document) =>
    document.filename || document.file_name || "Untitled PDF";

  const openPdf = async (document) => {
    try {
      setActionId(getDocumentId(document));

      const response = await API.get(
        `/documents/${getDocumentId(document)}/file`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      const previewWindow = window.open(url, "_blank");

      if (!previewWindow) {
        URL.revokeObjectURL(url);
        toast.error("Allow pop-ups to preview this PDF.");
        return;
      }

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      toast.error("Unable to preview PDF.");
    } finally {
      setActionId(null);
    }
  };

  const downloadPdf = async (document) => {
    let url;

    try {
      setActionId(getDocumentId(document));

      const response = await API.get(
        `/documents/${getDocumentId(document)}/file`,
        { responseType: "blob" }
      );

      url = URL.createObjectURL(response.data);

      const link = window.document.createElement("a");
      link.href = url;
      link.download = getDocumentName(document);
      window.document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("Download started!");
    } catch {
      toast.error("Unable to download PDF.");
    } finally {
      if (url) {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      setActionId(null);
    }
  };

  const startRename = (document) => {
    setEditingId(getDocumentId(document));
    setEditName(getDocumentName(document));
  };

  const saveRename = async (id) => {
    const filename = editName.trim();

    if (!filename) {
      toast.error("Filename cannot be empty.");
      return;
    }

    try {
      setActionId(id);

      await API.put(`/documents/${id}`, { filename });

      setDocuments((previous) =>
        previous.map((document) =>
          getDocumentId(document) === id
            ? { ...document, filename }
            : document
        )
      );

      setEditingId(null);
      toast.success("Document renamed!");
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to rename document."
      );
    } finally {
      setActionId(null);
    }
  };

  const deleteDocument = async (document) => {
    const id = getDocumentId(document);

    if (!window.confirm(`Delete "${getDocumentName(document)}"?`)) {
      return;
    }

    try {
      setActionId(id);

      await API.delete(`/documents/${id}`);

      setDocuments((previous) =>
        previous.filter((item) => getDocumentId(item) !== id)
      );

      toast.success("Document deleted!");
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to delete document."
      );
    } finally {
      setActionId(null);
    }
  };

  const filteredDocuments = documents.filter((document) =>
    getDocumentName(document)
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <section className="mx-auto w-full max-w-6xl animate-page-enter space-y-8">

      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`mb-2 text-[10px] font-semibold uppercase tracking-[2px] ${secondary}`}>
            Workspace / Library
          </p>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            My Documents
          </h1>

          <p className={`mt-2 text-sm ${secondary}`}>
            Organize, access and manage your PDF documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loading}
            className={`flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-medium transition hover:border-[#a87955] disabled:opacity-50 ${panel}`}
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/app/upload")}
            className="flex h-10 items-center gap-2 rounded-xl bg-[#805333] px-4 text-xs font-medium text-white transition hover:bg-[#986b48] active:scale-95"
          >
            <FaCloudUploadAlt />
            Upload PDF
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={`relative overflow-hidden rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-medium ${secondary}`}>
                Total Documents
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                {documents.length}
              </h2>

              <p className={`mt-2 text-[11px] ${secondary}`}>
                PDFs in your workspace
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#805333]/15 text-[#c18c62]">
              <FaFolderOpen size={21} />
            </div>
          </div>

          <div className="absolute -bottom-10 -right-5 h-28 w-28 rounded-full bg-[#a47755]/[0.06] blur-2xl" />
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-medium ${secondary}`}>
                Search Results
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                {filteredDocuments.length}
              </h2>

              <p className={`mt-2 text-[11px] ${secondary}`}>
                Matching documents
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#805333]/15 text-[#c18c62]">
              <FaSearch size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="space-y-4">
        <div className={`flex h-12 items-center gap-3 rounded-xl border px-4 transition focus-within:border-[#a87955] ${panel}`}>
          <FaSearch className={secondary} size={14} />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents by filename..."
            aria-label="Search documents"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#96877c]"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className={`rounded-md p-1 transition hover:text-[#c18c62] ${secondary}`}
            >
              <FaTimes size={13} />
            </button>
          )}
        </div>

        {/* LIST HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">All Documents</h2>
            <p className={`mt-1 text-xs ${secondary}`}>
              Your uploaded PDF collection
            </p>
          </div>

          <span className={`rounded-lg border px-3 py-1.5 text-[11px] ${panel}`}>
            {filteredDocuments.length} files
          </span>
        </div>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className={`animate-pulse rounded-2xl border p-5 ${panel}`}
            >
              <div className="flex gap-4">
                <div className="h-12 w-12 rounded-xl bg-current/10" />
                <div className="flex-1 space-y-3 pt-1">
                  <div className="h-3 w-2/3 rounded bg-current/10" />
                  <div className="h-2 w-1/3 rounded bg-current/10" />
                </div>
              </div>

              <div className="mt-6 h-9 rounded-lg bg-current/10" />
            </div>
          ))}
        </div>
      ) : filteredDocuments.length === 0 ? (

        /* EMPTY STATE */
        <div className={`rounded-2xl border px-6 py-16 text-center ${panel}`}>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#805333]/15 text-[#c18c62]">
            <FaFilePdf size={29} />
          </div>

          <h3 className="text-base font-semibold">
            {search
              ? "No matching documents"
              : "Your document library is empty"}
          </h3>

          <p className={`mx-auto mt-2 max-w-sm text-sm leading-6 ${secondary}`}>
            {search
              ? "We couldn't find any documents matching your search. Try another filename."
              : "Upload your first PDF and start exploring your documents with AI."}
          </p>

          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 rounded-lg border border-current/15 px-4 py-2 text-xs font-medium transition hover:border-[#a87955]"
            >
              Clear Search
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/app/upload")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#805333] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#986b48]"
            >
              <FaCloudUploadAlt />
              Upload your first PDF
            </button>
          )}
        </div>

      ) : (

        /* DOCUMENT CARDS */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredDocuments.map((document) => {
            const id = getDocumentId(document);
            const name = getDocumentName(document);
            const busy = actionId === id;

            return (
              <article
                key={id}
                className={`
                  group rounded-2xl border p-5
                  transition-all duration-200
                  hover:-translate-y-0.5 hover:border-[#a87955]
                  hover:shadow-lg hover:shadow-black/10
                  ${panel}
                `}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/10 bg-red-500/[0.07] text-red-400">
                    <FaFilePdf size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    {editingId === id ? (
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") saveRename(id);
                            if (event.key === "Escape") setEditingId(null);
                          }}
                          aria-label="New document filename"
                          className="min-w-0 flex-1 rounded-lg border border-[#805333]/40 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#b58a67]"
                          autoFocus
                        />

                        <button
                          type="button"
                          onClick={() => saveRename(id)}
                          disabled={busy}
                          className="rounded-lg bg-[#805333] p-2 text-white transition hover:bg-[#986b48] disabled:opacity-50"
                          title="Save"
                        >
                          <FaCheck />
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-current/20 p-2 transition hover:bg-current/5"
                          title="Cancel"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ) : (
                      <h3
                        className="break-all text-sm font-semibold leading-6"
                        title={name}
                      >
                        {name}
                      </h3>
                    )}

                    <div className={`mt-2 flex items-center gap-2 text-[11px] ${secondary}`}>
                      <span className="rounded-md bg-red-500/10 px-2 py-1 text-red-400">
                        PDF
                      </span>
                      <span>Document</span>
                    </div>
                  </div>

                  <span className={`hidden rounded-full border px-2.5 py-1 text-[10px] sm:inline-flex ${darkMode ? "border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-400" : "border-emerald-600/20 bg-emerald-500/[0.06] text-emerald-700"}`}>
                    Uploaded
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-current/10 pt-4">
                  <button
                    type="button"
                    onClick={() => openPdf(document)}
                    disabled={busy}
                    className="flex items-center gap-2 rounded-lg bg-[#805333]/15 px-3 py-2.5 text-xs font-medium text-[#c18c62] transition hover:bg-[#805333]/25 disabled:opacity-50"
                  >
                    <FaEye />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadPdf(document)}
                    disabled={busy}
                    className="flex items-center gap-2 rounded-lg border border-current/10 px-3 py-2.5 text-xs transition hover:border-[#a87955] disabled:opacity-50"
                  >
                    <FaDownload />
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={() => startRename(document)}
                    disabled={busy || editingId === id}
                    className="flex items-center gap-2 rounded-lg border border-current/10 px-3 py-2.5 text-xs transition hover:border-[#a87955] disabled:opacity-50"
                  >
                    <FaEdit />
                    Rename
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteDocument(document)}
                    disabled={busy}
                    aria-label={`Delete ${name}`}
                    title="Delete document"
                    className="ml-auto flex items-center justify-center rounded-lg border border-red-500/20 px-3 py-2.5 text-xs text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <FaTrash />
                  </button>
                </div>

                {busy && (
                  <div className={`mt-3 flex items-center gap-2 text-[11px] ${secondary}`}>
                    <FaSync className="animate-spin" />
                    Processing document...
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default DocumentsPage;
