import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = pdfjsWorker;
const PDF_OPTIONS = { withCredentials: true };

interface PdfDocumentViewerProps {
  pdfUrl: string;
}

export const PdfDocumentViewer: React.FC<PdfDocumentViewerProps> = ({ pdfUrl }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pageWidth, setPageWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setPageWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setPageCount(0);
    setLoadError(false);
  }, [pdfUrl]);

  return (
    <div ref={containerRef} className="w-full" aria-busy={!pageCount && !loadError}>
      {loadError ? (
        <p className="py-4 text-sm text-rose-300">This PDF could not be displayed.</p>
      ) : (
        <Document
          file={pdfUrl}
          options={PDF_OPTIONS}
          onLoadSuccess={({ numPages }) => setPageCount(numPages)}
          onLoadError={() => setLoadError(true)}
          loading={(
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              <span>Loading PDF...</span>
            </div>
          )}
          error={null}
          className="w-full"
        >
          {pageWidth > 0 && (
            <div className="space-y-3 sm:space-y-4">
              {Array.from({ length: pageCount }, (_, index) => (
                <div
                  key={`${pdfUrl}-${index + 1}`}
                  className="mx-auto w-fit max-w-full overflow-hidden rounded-sm border border-slate-700/60 bg-white shadow-lg"
                >
                  <Page
                    pageNumber={index + 1}
                    width={pageWidth}
                    renderTextLayer
                    renderAnnotationLayer
                    loading={null}
                  />
                </div>
              ))}
            </div>
          )}
        </Document>
      )}
    </div>
  );
};
