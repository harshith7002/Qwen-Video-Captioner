import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { VideoUploader } from './components/VideoUploader';
import { VideoPreview } from './components/VideoPreview';
import { ProcessingState } from './components/ProcessingState';
import { CaptionResult } from './components/CaptionResult';
import { ErrorMessage } from './components/ErrorMessage';
import { CaptionResult as CaptionResultType, HealthStatus, VideoMetadata } from './types';

export const App: React.FC = () => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [videoMeta, setVideoMeta] = useState<VideoMetadata | null>(null);
  const [result, setResult] = useState<CaptionResultType | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check health on mount
  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data: HealthStatus = await res.json();
        setHealth(data);
      }
    } catch (err) {
      console.warn('Backend health check failed:', err);
    }
  };

  const handleVideoSelected = (metadata: VideoMetadata) => {
    // Revoke previous URL if any
    if (videoMeta?.previewUrl) {
      URL.revokeObjectURL(videoMeta.previewUrl);
    }
    setVideoMeta(metadata);
    setResult(null);
    setError(null);
  };

  const handleReset = () => {
    if (videoMeta?.previewUrl) {
      URL.revokeObjectURL(videoMeta.previewUrl);
    }
    setVideoMeta(null);
    setResult(null);
    setError(null);
  };

  const handleGenerateCaption = async () => {
    if (!videoMeta) return;

    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', videoMeta.file);

    try {
      const response = await fetch('/api/caption', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to generate video caption.');
      }

      setResult(data as CaptionResultType);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app-container">
      <Header health={health} />

      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

      <div className="main-card">
        {!videoMeta ? (
          <VideoUploader
            onVideoSelected={handleVideoSelected}
            onError={(msg) => setError(msg)}
          />
        ) : (
          <>
            <VideoPreview
              metadata={videoMeta}
              onGenerate={handleGenerateCaption}
              onChangeVideo={handleReset}
              isProcessing={isProcessing}
            />

            {isProcessing && <ProcessingState />}
          </>
        )}
      </div>

      {result && (
        <CaptionResult
          result={result}
          onGenerateAgain={handleGenerateCaption}
          onReset={handleReset}
          isProcessing={isProcessing}
        />
      )}

      <footer className="footer">
        <p>Qwen Video Captioner • Multimodal Frame Sampling with Qwen Vision-Language Models</p>
      </footer>
    </div>
  );
};

export default App;
