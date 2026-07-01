'use client';

import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import PdfViewer from '@/components/PdfViewer';
import MappingPanel from '@/components/MappingPanel';
import JobStatusDisplay from '@/components/JobStatusDisplay';
import JsonResult from '@/components/JsonResult';
import { uploadPdfForExtraction, checkHealth } from '@/lib/api';
import {
  startConnection,
  joinJobGroup,
  onJobStatusChanged,
  offJobStatusChanged,
} from '@/lib/signalr';
import { DrawingBox, MappingField, JobStatusUpdate, JobStatus } from '@/types';

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [boxes, setBoxes] = useState<DrawingBox[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [statusUpdate, setStatusUpdate] = useState<JobStatusUpdate | null>(null);
  const [resultJson, setResultJson] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

  // Check backend health
  useEffect(() => {
    const check = async () => {
      try {
        const health = await checkHealth();
        setBackendOnline(true);
      } catch {
        setBackendOnline(false);
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, []);

  // Initialize SignalR
  useEffect(() => {
    startConnection();
  }, []);

  // Listen for status updates
  useEffect(() => {
    if (!jobId) return;

    const handleStatusUpdate = (update: JobStatusUpdate) => {
      if (update.jobId === jobId) {
        setStatusUpdate(update);

        if (update.status === JobStatus.Completed && update.resultJson) {
          setResultJson(update.resultJson);
          showToast('สกัดข้อมูลเสร็จสิ้น! 🎉', 'success');
        }

        if (update.status === JobStatus.Failed) {
          showToast(`เกิดข้อผิดพลาด: ${update.errorMessage}`, 'error');
        }
      }
    };

    onJobStatusChanged(handleStatusUpdate);
    joinJobGroup(jobId);

    return () => {
      offJobStatusChanged(handleStatusUpdate);
    };
  }, [jobId]);

  const showToast = (message: string, type: string) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setBoxes([]);
    setJobId(null);
    setStatusUpdate(null);
    setResultJson(null);
    setError(null);
  }, []);

  const handleFileRemove = useCallback(() => {
    setSelectedFile(null);
    setBoxes([]);
    setJobId(null);
    setStatusUpdate(null);
    setResultJson(null);
    setError(null);
  }, []);

  const handleBoxCreated = useCallback((box: DrawingBox) => {
    setBoxes((prev) => [...prev, box]);
  }, []);

  const handleBoxDeleted = useCallback((id: string) => {
    setBoxes((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const handleUpdateKey = useCallback((id: string, newKey: string) => {
    setBoxes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, key: newKey } : b))
    );
  }, []);

  const handleSubmit = async () => {
    if (!selectedFile || boxes.length === 0) {
      showToast('กรุณาเลือกไฟล์ PDF และกำหนดพื้นที่สกัดข้อมูลอย่างน้อย 1 จุด', 'error');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setResultJson(null);

    try {
      const mappingFields: MappingField[] = boxes.map((box) => ({
        key: box.key,
        bbox: {
          x1: box.startX,
          y1: box.startY,
          x2: box.startX + box.width,
          y2: box.startY + box.height,
        },
      }));

      const response = await uploadPdfForExtraction(selectedFile, mappingFields);
      setJobId(response.jobId);
      setStatusUpdate({
        jobId: response.jobId,
        status: JobStatus.Queued,
        statusText: 'อยู่ในคิว รอประมวลผล...',
        progress: 5,
      });

      // Join SignalR group for this job
      await joinJobGroup(response.jobId);
      showToast('ส่งงานสำเร็จ! กำลังประมวลผล...', 'info');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการส่งข้อมูล';
      setError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setBoxes([]);
    setJobId(null);
    setStatusUpdate(null);
    setResultJson(null);
    setError(null);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="app-logo-icon">⚡</div>
          <div className="app-logo-text">
            <h1>PDF2JSON</h1>
            <span>Local AI Extractor</span>
          </div>
        </div>
        <div className="header-status">
          <Link href="/" className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.15)] text-sm transition-all border border-[rgba(255,255,255,0.1)] text-[#e8e9f0] no-underline">
            <ArrowLeft className="w-4 h-4 text-[#6c5ce7]" />
            <span>กลับสู่ Admin Dashboard</span>
          </Link>
          <div className="status-badge">
            <div className={`status-dot ${backendOnline ? 'online' : 'offline'}`} />
            <span>{backendOnline ? 'Backend Online' : 'Backend Offline'}</span>
          </div>
          <div className="status-badge">
            <span>🤖</span>
            <span>Ollama AI</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-grid">
        {/* Left: PDF Viewer */}
        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="card-header">
              <span className="card-title">📄 อัปโหลดเอกสาร PDF</span>
            </div>
            <div className="card-body">
              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
                onRemove={handleFileRemove}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">🔍 Visual Mapping Dashboard</span>
              {selectedFile && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  ลากเมาส์เพื่อเลือกพื้นที่สกัดข้อมูล
                </span>
              )}
            </div>
            <div className="card-body" style={{ padding: '8px' }}>
              <PdfViewer
                file={selectedFile}
                boxes={boxes}
                onBoxCreated={handleBoxCreated}
                onBoxDeleted={handleBoxDeleted}
              />
            </div>
          </div>
        </div>

        {/* Right: Controls & Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Mapping Fields */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🎯 Mapping Fields</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {boxes.length} ฟิลด์
              </span>
            </div>
            <div className="card-body">
              <MappingPanel
                boxes={boxes}
                onUpdateKey={handleUpdateKey}
                onDeleteBox={handleBoxDeleted}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            className="btn btn-primary btn-full"
            onClick={handleSubmit}
            disabled={!selectedFile || boxes.length === 0 || isSubmitting || !backendOnline}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" /> กำลังส่ง...
              </>
            ) : (
              <>🚀 เริ่มสกัดข้อมูล</>
            )}
          </button>

          {/* Job Status */}
          {jobId && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">📊 สถานะการประมวลผล</span>
              </div>
              <div className="card-body">
                <JobStatusDisplay jobId={jobId} statusUpdate={statusUpdate} />
              </div>
            </div>
          )}

          {/* JSON Result */}
          {resultJson && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">✨ ผลลัพธ์ JSON</span>
              </div>
              <div className="card-body">
                <JsonResult json={resultJson} />
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div style={{
              padding: '14px 18px',
              background: 'rgba(255, 107, 107, 0.08)',
              border: '1px solid rgba(255, 107, 107, 0.2)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--accent-red)',
              fontSize: '13px',
            }}>
              ❌ {error}
            </div>
          )}

          {/* Reset Button */}
          {(jobId || resultJson) && (
            <button className="btn btn-secondary btn-full" onClick={handleReset}>
              🔄 เริ่มใหม่
            </button>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
