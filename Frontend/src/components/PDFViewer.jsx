import { Document, Page, pdfjs } from "react-pdf";
import { useState } from "react";
import {
  FaFilePdf,
  FaExpand,
  FaCompress,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

function PDFViewer({ pdfFile, currentPage }) {
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(700);
  const [fullscreen, setFullscreen] = useState(false);

  const handleLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(false);
  };

  const handleLoadError = () => {
    setLoading(false);
    setError(true);
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${
        fullscreen ? "fixed inset-3 z-50 flex flex-col" : "mt-6"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <FaFilePdf size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Document Preview
            </h2>
            <p className="text-xs text-slate-500">
              View and inspect your PDF document
            </p>
          </div>
        </div>

        {pdfFile && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((prev) => Math.max(400, prev - 100))}
              disabled={zoom <= 400}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
            >
              −
            </button>

            <span className="min-w-12 text-center text-xs font-semibold text-slate-600">
              {Math.round((zoom / 700) * 100)}%
            </span>

            <button
              onClick={() => setZoom((prev) => Math.min(1100, prev + 100))}
              disabled={zoom >= 1100}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
            >
              +
            </button>

            <button
              onClick={() => setFullscreen((prev) => !prev)}
              title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="ml-1 rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
            >
              {fullscreen ? <FaCompress /> : <FaExpand />}
            </button>
          </div>
        )}
      </div>

      {/* PDF Content */}
      <div
        className={`relative flex-1 overflow-auto bg-slate-100 p-5 ${
          fullscreen ? "min-h-0" : "min-h-[400px]"
        }`}
      >
        {!pdfFile ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-sm">
              <FaFilePdf size={34} />
            </div>

            <h3 className="text-lg font-bold text-slate-700">
              No document selected
            </h3>

            <p className="mt-2 max-w-xs text-sm text-slate-500">
              Upload or select a PDF document to preview its contents here.
            </p>
          </div>
        ) : (
          <div className="flex min-w-full justify-center">
            <Document
              file={pdfFile}
              onLoadSuccess={handleLoadSuccess}
              onLoadError={handleLoadError}
              loading={
                <div className="py-20 text-sm font-medium text-slate-500">
                  Loading PDF document...
                </div>
              }
              error={
                <div className="py-20 text-center text-sm font-medium text-red-500">
                  Unable to load this PDF document.
                </div>
              }
            >
              {!error && (
                <div className="overflow-hidden rounded-lg bg-white shadow-lg">
                  <Page
                    pageNumber={currentPage}
                    width={zoom}
                    renderTextLayer
                    renderAnnotationLayer
                    onRenderSuccess={() => setLoading(false)}
                  />
                </div>
              )}
            </Document>

            {error && (
              <p className="py-20 text-center text-sm text-red-500">
                Something went wrong while displaying this PDF.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      {pdfFile && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-5 py-3">
          <div className="text-xs font-medium text-slate-500">
            {loading ? "Preparing document..." : "PDF document loaded"}
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
            <FaChevronLeft className="text-slate-400" />
            Page {currentPage || 1} / {numPages || "..."}
            <FaChevronRight className="text-slate-400" />
          </div>
        </div>
      )}
    </div>
  );
}

export default PDFViewer;
