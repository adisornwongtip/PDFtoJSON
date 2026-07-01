'use client';

import React from 'react';
import { JobStatus, JobStatusUpdate } from '@/types';

interface JobStatusDisplayProps {
  jobId: string | null;
  statusUpdate: JobStatusUpdate | null;
}

const statusConfig: Record<JobStatus, { icon: string; label: string; color: string }> = {
  [JobStatus.Queued]: { icon: '⏳', label: 'รอคิว', color: 'var(--accent-orange)' },
  [JobStatus.Processing]: { icon: '⚙️', label: 'กำลังเริ่มประมวลผล', color: 'var(--accent-primary)' },
  [JobStatus.ExtractingText]: { icon: '📝', label: 'กำลังสกัดข้อความ', color: 'var(--accent-secondary)' },
  [JobStatus.CallingAI]: { icon: '🤖', label: 'AI กำลังวิเคราะห์', color: 'var(--accent-pink)' },
  [JobStatus.Validating]: { icon: '✅', label: 'กำลังตรวจสอบ', color: 'var(--accent-green)' },
  [JobStatus.Completed]: { icon: '🎉', label: 'เสร็จสิ้น', color: 'var(--accent-green)' },
  [JobStatus.Failed]: { icon: '❌', label: 'ล้มเหลว', color: 'var(--accent-red)' },
};

export default function JobStatusDisplay({ jobId, statusUpdate }: JobStatusDisplayProps) {
  if (!jobId) return null;

  const status = statusUpdate?.status ?? JobStatus.Queued;
  const config = statusConfig[status];
  const progress = statusUpdate?.progress ?? 0;

  return (
    <div className="job-status-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <span className="status-icon">{config.icon}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: '14px', color: config.color }}>
            {config.label}
          </div>
          <div className="status-text">
            {statusUpdate?.statusText || 'กำลังเตรียมข้อมูล...'}
          </div>
        </div>
      </div>

      <div className="progress-container">
        <div className="progress-bar-wrapper">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="progress-text">
          <span>Job: {jobId.substring(0, 8)}...</span>
          <span>{progress}%</span>
        </div>
      </div>

      {statusUpdate?.errorMessage && (
        <div style={{
          padding: '10px 14px',
          background: 'rgba(255, 107, 107, 0.1)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid rgba(255, 107, 107, 0.2)',
          fontSize: '12px',
          color: 'var(--accent-red)',
          marginTop: '8px',
        }}>
          {statusUpdate.errorMessage}
        </div>
      )}
    </div>
  );
}
