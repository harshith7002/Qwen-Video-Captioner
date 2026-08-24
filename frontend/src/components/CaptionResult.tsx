import React, { useState } from 'react';
import { Copy, Check, RefreshCw, Upload, Sparkles } from 'lucide-react';
import { CaptionResult as CaptionResultType } from '../types';

interface CaptionResultProps {
  result: CaptionResultType;
  onGenerateAgain: () => void;
  onReset: () => void;
  isProcessing: boolean;
}

export const CaptionResult: React.FC<CaptionResultProps> = ({
  result,
  onGenerateAgain,
  onReset,
  isProcessing
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy caption:', err);
    }
  };

  return (
    <div className="result-card">
      <div className="result-header">
        <div className="result-title">
          <Sparkles size={20} style={{ color: '#818cf8' }} />
          Generated Caption
        </div>
        <button
          className="btn-secondary"
          onClick={handleCopy}
          style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
        >
          {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
          {copied ? 'Copied!' : 'Copy Caption'}
        </button>
      </div>

      <div className="caption-text-box">
        {result.caption}
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Duration</span>
          <span className="metric-value">{result.duration_seconds}s</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Frames Analyzed</span>
          <span className="metric-value">{result.frames_analyzed}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Processing Time</span>
          <span className="metric-value">{result.processing_time_seconds}s</span>
        </div>
      </div>

      <div className="result-actions">
        <button
          className="btn-primary"
          onClick={onGenerateAgain}
          disabled={isProcessing}
          style={{ flex: '1 1 200px' }}
        >
          <RefreshCw size={18} />
          Generate Again
        </button>
        <button
          className="btn-secondary"
          onClick={onReset}
          disabled={isProcessing}
          style={{ flex: '1 1 200px' }}
        >
          <Upload size={18} />
          Upload New Video
        </button>
      </div>
    </div>
  );
};
