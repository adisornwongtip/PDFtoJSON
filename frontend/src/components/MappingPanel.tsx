'use client';

import React from 'react';
import { DrawingBox } from '@/types';

interface MappingPanelProps {
  boxes: DrawingBox[];
  onUpdateKey: (id: string, newKey: string) => void;
  onDeleteBox: (id: string) => void;
}

export default function MappingPanel({ boxes, onUpdateKey, onDeleteBox }: MappingPanelProps) {
  if (boxes.length === 0) {
    return (
      <div className="mapping-empty">
        <p>🎯 ลากเมาส์บน PDF เพื่อเลือกพื้นที่</p>
        <p style={{ marginTop: '4px', fontSize: '11px' }}>
          แต่ละพื้นที่จะถูกแปลงเป็น Key ใน JSON
        </p>
      </div>
    );
  }

  return (
    <div className="mapping-list">
      {boxes.map((box) => (
        <div key={box.id} className="mapping-item">
          <div className="mapping-color-dot" style={{ backgroundColor: box.color }} />
          <div style={{ flex: 1 }}>
            <input
              className="mapping-key-input"
              value={box.key}
              onChange={(e) => onUpdateKey(box.id, e.target.value)}
              placeholder="ชื่อ Key..."
              spellCheck={false}
            />
            <div className="mapping-coords">
              ({Math.round(box.startX)}, {Math.round(box.startY)}) →
              ({Math.round(box.startX + box.width)}, {Math.round(box.startY + box.height)})
            </div>
          </div>
          <button
            className="mapping-delete-btn"
            onClick={() => onDeleteBox(box.id)}
            title="ลบฟิลด์"
          >
            🗑
          </button>
        </div>
      ))}
    </div>
  );
}
