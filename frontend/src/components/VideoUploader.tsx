import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { VideoMetadata } from '../types';

interface VideoUploaderProps {
  onVideoSelected: (metadata: VideoMetadata) => void;
  onError: (errorMsg: string) => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelected, onError }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const processFile = (file: File) => {
    const validExtensions = ['mp4', 'mov', 'webm', 'avi', 'mkv'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!validExtensions.includes(ext)) {
      onError(`Unsupported file type (.${ext}). Please select an MP4, MOV, WebM, AVI, or MKV video.`);
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      onError('Video file size exceeds the 100 MB limit. Please select a smaller video.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = previewUrl;

    tempVideo.onloadedmetadata = () => {
      const durationSeconds = tempVideo.duration || 0;
      onVideoSelected({
        file,
        name: file.name,
        sizeFormatted: formatFileSize(file.size),
        durationFormatted: formatDuration(durationSeconds),
        durationSeconds: roundTwoDecimals(durationSeconds),
        previewUrl
      });
    };

    tempVideo.onerror = () => {
      onError('Failed to load video metadata. The file may be corrupted or unsupported by your browser.');
    };
  };

  const roundTwoDecimals = (val: number) => Math.round(val * 100) / 100;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div
      className={`upload-zone ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,video/x-matroska"
        style={{ display: 'none' }}
      />
      <div className="upload-icon-wrapper">
        <Upload size={32} />
      </div>
      <div className="upload-title">Drop your video here or click to browse</div>
      <div className="upload-hint">Supports MP4, MOV, WebM, AVI, MKV (Up to 100 MB)</div>
      <button
        type="button"
        className="browse-btn"
        onClick={(e) => {
          e.stopPropagation();
          fileInputRef.current?.click();
        }}
      >
        Choose Video
      </button>
    </div>
  );
};
