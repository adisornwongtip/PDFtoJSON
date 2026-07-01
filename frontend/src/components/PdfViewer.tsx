'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { DrawingBox } from '@/types';

// Dynamic import of react-pdf to avoid SSR issues
import dynamic from 'next/dynamic';

const Document = dynamic(
  () => import('react-pdf').then((mod) => mod.Document),
  { ssr: false }
);

const PageComponent = dynamic(
  () => import('react-pdf').then((mod) => mod.Page),
  { ssr: false }
);

interface PdfViewerProps {
  file: File | null;
  boxes: DrawingBox[];
  onBoxCreated: (box: DrawingBox) => void;
  onBoxDeleted: (id: string) => void;
}

const BOX_COLORS = [
  '#6c5ce7', '#00d2d3', '#fd79a8', '#fdcb6e', '#00b894',
  '#e17055', '#0984e3', '#d63031', '#6ab04c', '#eb4d4b',
];

export default function PdfViewer({ file, boxes, onBoxCreated, onBoxDeleted }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [currentBox, setCurrentBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [pageWidth, setPageWidth] = useState<number>(0);
  const [pdfReady, setPdfReady] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Set up PDF.js worker on client side only
  useEffect(() => {
    import('react-pdf').then((mod) => {
      mod.pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${mod.pdfjs.version}/build/pdf.worker.min.mjs`;
      setPdfReady(true);
    });
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setCurrentPage(1);
  }

  const getRelativePosition = useCallback((e: React.MouseEvent) => {
    const overlay = overlayRef.current;
    if (!overlay) return { x: 0, y: 0 };
    const rect = overlay.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      const pos = getRelativePosition(e);
      setIsDrawing(true);
      setDrawStart(pos);
      setCurrentBox({ x: pos.x, y: pos.y, w: 0, h: 0 });
    },
    [getRelativePosition]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing || !drawStart) return;
      const pos = getRelativePosition(e);
      setCurrentBox({
        x: Math.min(pos.x, drawStart.x),
        y: Math.min(pos.y, drawStart.y),
        w: Math.abs(pos.x - drawStart.x),
        h: Math.abs(pos.y - drawStart.y),
      });
    },
    [isDrawing, drawStart, getRelativePosition]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !currentBox) {
      setIsDrawing(false);
      return;
    }

    if (currentBox.w > 10 && currentBox.h > 10) {
      const newBox: DrawingBox = {
        id: Date.now().toString(),
        key: `field_${boxes.length + 1}`,
        startX: currentBox.x,
        startY: currentBox.y,
        width: currentBox.w,
        height: currentBox.h,
        color: BOX_COLORS[boxes.length % BOX_COLORS.length],
      };
      onBoxCreated(newBox);
    }

    setIsDrawing(false);
    setDrawStart(null);
    setCurrentBox(null);
  }, [isDrawing, currentBox, boxes.length, onBoxCreated]);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setPageWidth(containerRef.current.clientWidth - 4);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  if (!file) {
    return (
      <div className="pdf-viewer-container">
        <div className="pdf-placeholder">
          <div className="pdf-placeholder-icon">📄</div>
          <p>อัปโหลดไฟล์ PDF เพื่อเริ่มต้น</p>
          <p style={{ fontSize: '12px', marginTop: '8px', color: 'var(--text-muted)' }}>
            จากนั้นลากเมาส์เพื่อกำหนดพื้นที่ที่ต้องการสกัดข้อมูล
          </p>
        </div>
      </div>
    );
  }

  if (!pdfReady) {
    return (
      <div className="pdf-viewer-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="pdf-viewer-container" ref={containerRef}>
        <div className="pdf-viewer-canvas-wrapper">
          <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
            <PageComponent
              pageNumber={currentPage}
              width={pageWidth > 0 ? pageWidth : undefined}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          </Document>

          <div
            ref={overlayRef}
            className="bounding-box-overlay"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {boxes.map((box) => (
              <div
                key={box.id}
                className="bbox-rect"
                style={{
                  left: box.startX,
                  top: box.startY,
                  width: box.width,
                  height: box.height,
                  borderColor: box.color,
                  backgroundColor: `${box.color}1a`,
                }}
              >
                <span className="bbox-label" style={{ backgroundColor: box.color }}>
                  {box.key}
                </span>
                <button
                  className="bbox-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBoxDeleted(box.id);
                  }}
                >
                  ✕
                </button>
              </div>
            ))}

            {isDrawing && currentBox && currentBox.w > 5 && currentBox.h > 5 && (
              <div
                className="bbox-rect"
                style={{
                  left: currentBox.x,
                  top: currentBox.y,
                  width: currentBox.w,
                  height: currentBox.h,
                  borderColor: BOX_COLORS[boxes.length % BOX_COLORS.length],
                  backgroundColor: `${BOX_COLORS[boxes.length % BOX_COLORS.length]}1a`,
                  borderStyle: 'dashed',
                }}
              />
            )}
          </div>
        </div>
      </div>

      {numPages > 1 && (
        <div className="pdf-page-nav">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
          >
            ◀ ก่อนหน้า
          </button>
          <span className="pdf-page-info">
            หน้า {currentPage} / {numPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
            disabled={currentPage >= numPages}
          >
            ถัดไป ▶
          </button>
        </div>
      )}
    </div>
  );
}
