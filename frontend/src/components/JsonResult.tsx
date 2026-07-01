'use client';

import React, { useState } from 'react';

interface JsonResultProps {
  json: string;
}

export default function JsonResult({ json }: JsonResultProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = json;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pretty format the JSON
  let formattedJson = json;
  try {
    formattedJson = JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    // Use as-is if not valid JSON
  }

  return (
    <div className="json-result-container">
      <pre className="json-result-pre">
        {formattedJson}
      </pre>

      <div className="json-actions">
        <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
          {copied ? '✅ คัดลอกแล้ว!' : '📋 คัดลอก JSON'}
        </button>
        <button className="btn btn-success btn-sm" onClick={handleDownload}>
          ⬇️ ดาวน์โหลด
        </button>
      </div>
    </div>
  );
}
