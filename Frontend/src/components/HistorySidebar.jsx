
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
          : "Failed to load documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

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
    doc.filename?.toLowerCase().includes(searchText)
  );

  const filteredChats = chats.filter(
    (chat) =>
      chat.question?.toLowerCase().includes(searchText) ||
      chat.answer?.toLowerCase().includes(searchText)
  );

  const openPdf = async (document) => {
    try {
      const res = await api.get(`/documents/${document.id}/file`, {
        responseType: "blob",
      });

      const pdfUrl = URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" })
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
        new Blob([res.data], { type: "application/pdf" })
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
            : doc
        )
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
            : "Rename failed."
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
          : "Delete failed."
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
    <aside className="flex h-[760px] w-full flex-col overflow-hidden rounded-2xl border border-[#30251f] bg-[#17120f] text-[#eee5dd] shadow-xl shadow-black/20">

      {/* Header */}
      <div className="border-b border-[#30251f] p-5">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#59402f] bg-[#302016] text-[#d5a77d]">
              <FaHistory size={17} />
            </div>

            <div>
              <h2 className="text-sm font-bold tracking-wide text-[#f5ede5]">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-[#928075]">
                Documents and conversations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loading}
            title="Refresh documents"
            className="rounded-lg border border-[#403027] bg-[#211914] p-2.5 text-[#a99586] transition duration-200 hover:border-[#805c40] hover:bg-[#38251b] hover:text-[#e6bd98] disabled:opacity-50"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} size={13} />
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-xl border border-[#403027] bg-[#100d0b] px-4 py-3 transition focus-within:border-[#9a704f] focus-within:ring-2 focus-within:ring-[#9a704f]/10">
          <FaSearch className="shrink-0 text-[#927c6c]" size={13} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activity..."
            className="min-w-0 flex-1 bg-transparent text-xs text-[#eee5dd] outline-none placeholder:text-[#76675c]"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-[#927c6c] transition hover:text-red-400"
              title="Clear search"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-8 overflow-y-auto p-5">

        {/* Recent Documents */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaFolderOpen className="text-[#c18d62]" size={14} />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#cbb8a8]">
                Recent Documents
              </h3>
            </div>

            <span className="rounded-md border border-[#59402f] bg-[#302016] px-2 py-1 text-[10px] font-bold text-[#dfb28b]">
              {filteredDocuments.length}
            </span>
          </div>

          {loading && documents.length === 0 && (
            <p className="py-5 text-center text-xs text-[#928075]">
              Loading documents...
            </p>
          )}

          {!loading && filteredDocuments.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#403027] bg-[#100d0b]/60 px-4 py-7 text-center">
              <FiFileText className="mx-auto mb-3 text-2xl text-[#66574c]" />
              <p className="text-xs text-[#928075]">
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
                className="group relative flex items-center gap-3 rounded-xl border border-[#30251f] bg-[#211914] p-3 transition duration-200 hover:border-[#735039] hover:bg-[#2b1e17]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-900/30 bg-red-950/30">
                  <FaFilePdf className="text-red-400" size={15} />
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
                      className="w-full rounded-lg border border-[#9a704f] bg-[#100d0b] px-2 py-2 text-xs text-[#eee5dd] outline-none"
                    />

                    <div className="mt-2 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => renameDocument(document.id)}
                        className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                      >
                        <FaCheck /> Save
                      </button>

                      <button
                        type="button"
                        onClick={cancelRename}
                        className="text-xs font-semibold text-red-400 hover:text-red-300"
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
                      <p className="truncate text-xs font-semibold text-[#e8ddd3] transition group-hover:text-[#e6bd98]">
                        {document.filename}
                      </p>
                      <p className="mt-1 text-[10px] text-[#89786b]">
                        PDF Document
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(
                          openMenu === document.id ? null : document.id
                        );
                      }}
                      title="Document options"
                      className="shrink-0 rounded-lg p-2 text-[#8c796b] transition hover:bg-[#493022] hover:text-[#f0c49e]"
                    >
                      <FaEllipsisV size={12} />
                    </button>
                  </>
                )}

                {/* Document Menu */}
                {openMenu === document.id && editingId !== document.id && (
                  <div className="absolute right-2 top-12 z-50 w-40 overflow-hidden rounded-xl border border-[#49372b] bg-[#1c1511] py-1 shadow-2xl shadow-black/40">
                    <button
                      type="button"
                      onClick={() => openPdf(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-[#d8c9bc] transition hover:bg-[#302016] hover:text-white"
                    >
                      <FaEye className="text-[#d5a77d]" /> Open PDF
                    </button>

                    <button
                      type="button"
                      onClick={() => startRename(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-[#d8c9bc] transition hover:bg-[#302016] hover:text-white"
                    >
                      <FaEdit className="text-amber-400" /> Rename
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadPdf(document)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-[#d8c9bc] transition hover:bg-[#302016] hover:text-white"
                    >
                      <FaDownload className="text-emerald-400" /> Download
                    </button>

                    <div className="my-1 border-t border-[#30251f]" />

                    <button
                      type="button"
                      onClick={() => deleteDocument(document.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-xs text-red-400 transition hover:bg-red-950/30"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Recent Conversations */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaComments className="text-[#c18d62]" size={14} />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#cbb8a8]">
                Recent Conversations
              </h3>
            </div>

            <span className="rounded-md border border-[#59402f] bg-[#302016] px-2 py-1 text-[10px] font-bold text-[#dfb28b]">
              {filteredChats.length}
            </span>
          </div>

          {filteredChats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#403027] bg-[#100d0b]/60 px-4 py-7 text-center">
              <FiMessageSquare className="mx-auto mb-3 text-2xl text-[#66574c]" />
              <p className="text-xs text-[#928075]">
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
                  className="rounded-xl border border-[#30251f] bg-[#211914] p-4 transition duration-200 hover:border-[#735039] hover:bg-[#2b1e17]"
                >
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 rounded-lg border border-[#59402f] bg-[#302016] p-2">
                      <FaComments className="text-xs text-[#d5a77d]" />
                    </div>

                    <h4 className="line-clamp-2 min-w-0 flex-1 text-xs font-semibold leading-5 text-[#eee5dd]">
                      {chat.question}
                    </h4>
                  </div>

                  <p className="mt-3 line-clamp-3 text-[11px] leading-5 text-[#a49386]">
                    {chat.answer}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#382a21] pt-3">
                    <button
                      type="button"
                      onClick={() => onSelect && onSelect(chat)}
                      className="flex items-center gap-2 text-[11px] font-semibold text-[#d5a77d] transition hover:text-[#f0c49e]"
                    >
                      <FaSearch size={11} />
                      View Sources
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteChat(chat)}
                      title="Remove chat from history"
                      className="rounded-lg p-2 text-[#89786b] transition hover:bg-red-950/40 hover:text-red-400"
                    >
                      <FaTrash size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <div className="border-t border-[#30251f] bg-[#100d0b]/70 px-5 py-4">
        <p className="text-center text-[10px] font-medium tracking-wide text-[#76675c]">
          DocuTrust AI · Your document activity
        </p>
      </div>
    </aside>
  );
}

export default HistorySidebar;
