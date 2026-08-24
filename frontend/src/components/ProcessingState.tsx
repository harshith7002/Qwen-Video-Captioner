import React from 'react';

export const ProcessingState: React.FC = () => {
  return (
    <div className="processing-card">
      <div className="spinner" />
      <div className="processing-title">Analyzing video frames with Qwen...</div>
      <div className="processing-sub" style={{ marginTop: '0.5rem', maxWidth: '400px' }}>
        Extracting representative frames, analyzing temporal changes, and synthesizing a video caption. This usually takes 5–15 seconds.
      </div>
    </div>
  );
};
