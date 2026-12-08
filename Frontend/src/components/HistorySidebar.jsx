import { useEffect, useRef, useState } from "react";
import {
  FaSearch,
  FaTrash,
  FaFilePdf,
  FaHistory,
  FaEllipsisV,
  FaEye,
  FaEdit,
  FaDownload,
  FaFolderOpen,
  FaComments,
  FaSyncAlt,
  FaTimes,
  FaCheck,
} from "react-icons/fa";
import { FiFileText, FiMessageSquare } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";

function HistorySidebar({ chats = [], onSelect, setHistory }) {
  const [search, setSearch] = useState("");
  const [documents, setDocuments] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(false);

  const menuRef = useRef(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/documents");
      setDocuments(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Fetch documents error:", error);
      toast.error(
        error.response?.status === 401
          ? "Please login again."
          : "Failed to load documents.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const searchText = search.toLowerCase().trim();

  const filteredDocuments = documents.filter((doc) =>
    doc.filename?.toLowerCase().includes(searchText),
  );

  const filteredChats = chats.filter(
    (chat) =>
      chat.question?.toLowerCase().includes(searchText) ||
      chat.answer?.toLowerCase().includes(searchText),
  );

  const openPdf = async (document) => {
    try {
      const res = await api.get(`/documents/${document.id}/file`, {
        responseType: "blob",
      });

      const pdfUrl = URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );

      const newWindow = window.open(pdfUrl, "_blank");

      if (!newWindow) {
        URL.revokeObjectURL(pdfUrl);
        toast.error("Please allow pop-ups to open PDFs.");
        return;
      }

      setOpenMenu(null);

      setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
    } catch (error) {
      console.error("Open PDF error:", error);
      toast.error("Unable to open PDF.");
    }
  };

  const downloadPdf = async (document) => {
    try {
      const res = await api.get(`/documents/${document.id}/file`, {
        responseType: "blob",
      });

      const pdfUrl = URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );

      const link = window.document.createElement("a");
      link.href = pdfUrl;
      link.download = document.filename;
      window.document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(pdfUrl);
      setOpenMenu(null);
      toast.success("PDF downloaded successfully.");
    } catch (error) {
      console.error("Download PDF error:", error);
      toast.error("Download failed.");
    }
  };

  const startRename = (document) => {
    setEditingId(document.id);
    setEditName(document.filename.replace(/\.pdf$/i, ""));
    setOpenMenu(null);
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditName("");
  };

  const renameDocument = async (documentId) => {
    const trimmedName = editName.trim();

    if (!trimmedName) {
      toast.error("File name cannot be empty.");
      return;
    }

    const newFilename = trimmedName.toLowerCase().endsWith(".pdf")
      ? trimmedName
      : `${trimmedName}.pdf`;

    try {
      const res = await api.put(`/documents/${documentId}`, {
        filename: newFilename,
      });

      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === documentId
            ? { ...doc, filename: res.data?.filename || newFilename }
            : doc,
        ),
      );

      cancelRename();
      toast.success("PDF renamed successfully.");
    } catch (error) {
      console.error("Rename error:", error);

      toast.error(
        error.response?.status === 404
          ? "Document not found."
          : error.response?.status === 422
            ? "Invalid file name."
            : "Rename failed.",
      );
    }
  };

  const deleteDocument = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      await api.delete(`/documents/${documentId}`);

      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));

      setOpenMenu(null);
      toast.success("Document deleted successfully.");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error.response?.status === 404
          ? "Document not found."
          : "Delete failed.",
      );
    }
  };

  const deleteChat = (chat) => {
    if (!setHistory) return;

    const originalIndex = chats.indexOf(chat);
    if (originalIndex === -1) return;

    setHistory((prev) => prev.filter((_, index) => index !== originalIndex));

    toast.success("Chat removed from history.");
  };

  return (
    <aside className="flex h-[760px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/10">
      {/* Header */}
      <div className="border-b border-slate-100 p-5 dark:border-slate-800">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <FaHistory size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Your workspace activity
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loading}
            title="Refresh documents"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950">
          <FaSearch className="shrink-0 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your activity..."
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-slate-400 transition hover:text-red-500"
              title="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-8 overflow-y-auto p-5">
        {/* Documents */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaFolderOpen className="text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                Recent Documents
              </h3>
            </div>

            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              {filteredDocuments.length}
            </span>
          </div>

          {loading && documents.length === 0 && (
            <p className="py-4 text-center text-xs text-slate-500">
              Loading documents...
            </p>
          )}

          {!loading && filteredDocuments.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center dark:border-slate-700">
              <FiFileText className="mx-auto mb-3 text-3xl text-slate-300" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {search
                  ? "No matching documents found."
                  : "No uploaded documents yet."}
              </p>
            </div>
          )}

          <div className="space-y-2">
            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                ref={openMenu === document.id ? menuRef : null}
                className="group relative flex items-center gap-3 rounded-xl border border-transparent bg-slate-50 p-3 transition hover:border-indigo-100 hover:bg-indigo-50/50 dark:bg-slate-800/70 dark:hover:border-slate-700 dark:hover:bg-slate-800"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/40">
                  <FaFilePdf className="text-red-500" />
                </div>

                {editingId === document.id ? (
                  <div className="min-w-0 flex-1">
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") renameDocument(document.id);
                        if (e.key === "Escape") cancelRename();
                      }}
                      className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-2 text-xs text-slate-800 outline-none dark:bg-slate-900 dark:text-white"
                    />

                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => renameDocument(document.id)}
                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600"
                      >
                        <FaCheck /> Save
                      </button>

                      <button
                        type="button"
                        onClick={cancelRename}
                        className="text-xs font-semibold text-red-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openPdf(document)}
                      title={document.filename}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-semibold text-slate-700 transition group-hover:text-indigo-600 dark:text-slate-200 dark:group-hover:text-indigo-400">
                        {document.filename}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        PDF Document
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(
                          openMenu === document.id ? null : document.id,
                        );
                      }}
                      title="Document options"
                      className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                      <FaEllipsisV size={13} />
                    </button>
                  </>
                )}

                {/* Menu */}
                {openMenu === document.id && editingId !== document.id && (
                  <div className="absolute right-2 top-12 z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => openPdf(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <FaEye className="text-indigo-500" /> Open PDF
                    </button>

                    <button
                      type="button"
                      onClick={() => startRename(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <FaEdit className="text-amber-500" /> Rename
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadPdf(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <FaDownload className="text-emerald-500" /> Download
                    </button>

                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                    <button
                      type="button"
                      onClick={() => deleteDocument(document.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Conversations */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaComments className="text-violet-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                Recent Conversations
              </h3>
            </div>

            <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-600 dark:bg-violet-950 dark:text-violet-400">
              {filteredChats.length}
            </span>
          </div>

          {filteredChats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center dark:border-slate-700">
              <FiMessageSquare className="mx-auto mb-3 text-3xl text-slate-300" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {search
                  ? "No matching conversations."
                  : "No conversations yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredChats.map((chat, index) => (
                <div
                  key={`${chat.question}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-violet-200 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-violet-900"
                >
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 rounded-lg bg-violet-50 p-2 dark:bg-violet-950/50">
                      <FaComments className="text-xs text-violet-500" />
                    </div>

                    <h4 className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-5 text-slate-800 dark:text-white">
                      {chat.question}
                    </h4>
                  </div>

                  <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {chat.answer}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => onSelect && onSelect(chat)}
                      className="flex items-center gap-2 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800 dark:text-indigo-400"
                    >
                      <FaSearch />
                      View Sources
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteChat(chat)}
                      title="Remove chat from history"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/50">
        <p className="text-center text-[11px] font-medium text-slate-400">
          DocuTrust AI · Your document activity
        </p>
      </div>
    </aside>
  );
}

export default HistorySidebar;
