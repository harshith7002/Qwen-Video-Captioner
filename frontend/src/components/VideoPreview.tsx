import React from 'react';
import { Film, Sparkles, RefreshCw, Clock, HardDrive } from 'lucide-react';
import { VideoMetadata } from '../types';

interface VideoPreviewProps {
  metadata: VideoMetadata;
  onGenerate: () => void;
  onChangeVideo: () => void;
  isProcessing: boolean;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  metadata,
  onGenerate,
  onChangeVideo,
  isProcessing
}) => {
  return (
    <div className="video-preview-container">
      <div className="video-wrapper">
        <video controls src={metadata.previewUrl} />
      </div>

      <div className="video-meta-bar">
        <div className="file-info">
          <Film className="file-icon" size={20} />
          <span className="file-name" title={metadata.name}>
            {metadata.name}
          </span>
        </div>

        <div className="meta-pills">
          <span className="pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={12} /> {metadata.durationFormatted}
          </span>
          <span className="pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <HardDrive size={12} /> {metadata.sizeFormatted}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <button
          className="btn-primary"
          onClick={onGenerate}
          disabled={isProcessing}
        >
          <Sparkles size={18} />
          Generate Caption
        </button>
        <button
          className="btn-secondary"
          onClick={onChangeVideo}
          disabled={isProcessing}
        >
          <RefreshCw size={16} />
          Change Video
        </button>
      </div>
    </div>
  );
};
